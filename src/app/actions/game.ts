"use server";

import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { Game, GameState, Player } from "@/types/game";
import { SupabaseClient } from "@supabase/supabase-js";

export async function createGame(minInterval: number, maxInterval: number) {
  const supabase = await createClient();
  const gameId = nanoid(6);

  const { error } = await supabase.from("game").insert({
    id: gameId,
    min_interval: minInterval,
    max_interval: maxInterval,
    is_started: false,
  });

  if (error) throw error;
  redirect(`/game/${gameId}`);
}

export async function joinGame(
  gameCode: string,
  playerName: string,
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase.from("player").insert({
    id: nanoid(10),
    name: playerName,
    game_id: gameCode,
  });

  if (error) throw error;

  revalidatePath(`/game/${gameCode}`);
  return true;
}

function isEventWithDrawTime(data: unknown): data is { draw_time: string } {
  return (
    typeof data === "object" &&
    data !== null &&
    "draw_time" in data &&
    typeof (data as { draw_time: unknown }).draw_time === "string"
  );
}

export async function getGame(id: string): Promise<Game | null> {
  const supabase = await createClient();

  // @ts-expect-error your mom
  console.log(await supabase.rpc("get_current_user"));

  const { data: game, error: gameError } = await supabase
    .from("game")
    .select("*")
    .eq("id", id)
    .single();

  if (gameError || !game) {
    throw new Error("Game not found");
  }

  const { data: players, error: playerError } = await supabase
    .from("player")
    .select("id, name")
    .eq("game_id", id)
    .order("created_at", { ascending: true });

  if (playerError) throw playerError;

  // Get the most recent draw time from events
  const { data: latestEvent } = await supabase
    .from("event")
    .select("*")
    .eq("game_id", id)
    .in("type", ["GAME_STARTED", "GAME_PROGRESS"])
    .order("timestamp", { ascending: false })
    .limit(1);

  const eventData = latestEvent?.[0]?.event_data;
  const drawTime = isEventWithDrawTime(eventData)
    ? new Date(eventData.draw_time).getTime()
    : undefined;

  return {
    code: game.id,
    min_interval: game.min_interval,
    max_interval: game.max_interval,
    is_started: game.is_started ?? false,
    players: players,
    next_draw_timestamp: game.is_started ? drawTime : undefined,
  };
}

export async function startGame(gameCode: string) {
  const supabase = await createClient();

  const { data: game, error: fetchError } = await supabase
    .from("game")
    .select("min_interval, max_interval")
    .eq("id", gameCode)
    .single();

  if (fetchError || !game) {
    return { error: "Game not found" };
  }

  const { error } = await supabase
    .from("game")
    .update({ is_started: true })
    .eq("id", gameCode);

  if (error) throw error;

  // Calculate draw time
  const drawTime = calculateDrawTime(game.min_interval, game.max_interval);

  // Create GAME_STARTED event
  const { error: eventError } = await supabase.from("event").insert({
    game_id: gameCode,
    type: "GAME_STARTED",
    event_data: {
      draw_time: drawTime.iso,
    },
  });

  if (eventError) throw eventError;

  // Schedule the first draw event
  const { error: scheduleError } = await supabase
    .from("scheduled_events")
    .insert({
      ready_at: drawTime.iso,
      event_data: {
        game_id: gameCode,
        event_type: "DRAW",
      },
    });

  if (scheduleError) throw scheduleError;

  revalidatePath(`/game/${gameCode}`);
  return { success: true };
}

function calculateDrawTime(minInterval: number, maxInterval: number) {
  const random = Math.random();
  const drawTime = minInterval + (maxInterval - minInterval) * random;
  const futureDate = new Date(Date.now() + drawTime * 1000);
  return {
    iso: futureDate.toISOString(),
    cron: `${futureDate.getMinutes()} ${futureDate.getHours()} ${futureDate.getDate()} ${
      futureDate.getMonth() + 1
    } *`,
  };
}

export async function updateGameSettings(
  code: string,
  minTime: number,
  maxTime: number,
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("game")
    .update({
      min_interval: minTime,
      max_interval: maxTime,
    })
    .eq("id", code);

  if (error) throw error;
  revalidatePath(`/game/${code}`);
}

export async function leaveGame(gameCode: string, playerId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("player")
    .delete()
    .eq("game_id", gameCode)
    .eq("id", playerId);

  if (error) throw error;
  revalidatePath(`/game/${gameCode}`);
}

export async function createGameProgress(gameCode: string, playerId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("event").insert({
    game_id: gameCode,
    player_id: playerId,
    type: "GAME_PROGRESS",
  });

  if (error) throw error;
  revalidatePath(`/game/${gameCode}`);
}

interface GameEventData {
  draw_time?: string;
  game_id?: string;
  event_type?: string;
}

interface GameEvent {
  id: string;
  game_id: string;
  player_id?: string;
  type: string;
  event_data?: GameEventData;
  timestamp: string;
}

async function fetchGameSettings(supabase: SupabaseClient, gameCode: string) {
  const { data: game, error: gameError } = await supabase
    .from("game")
    .select("min_interval, max_interval")
    .eq("id", gameCode)
    .single();

  if (gameError || !game) {
    throw new Error("Game not found");
  }

  return game;
}

export async function fetchPlayers(
  supabase: SupabaseClient,
  gameCode: string,
): Promise<Player[]> {
  const { data: players } = await supabase
    .from("player")
    .select("id, name")
    .eq("game_id", gameCode);

  return players ?? [];
}

async function fetchLatestEvent(
  supabase: SupabaseClient,
  gameCode: string,
): Promise<GameEvent | undefined> {
  const { data: latestEvent } = await supabase
    .from("event")
    .select("*")
    .eq("game_id", gameCode)
    .order("timestamp", { ascending: false })
    .limit(1);

  return latestEvent?.[0];
}

export async function fetchProgressEvents(
  supabase: SupabaseClient,
  gameCode: string,
): Promise<GameEvent[]> {
  const { data: progressEvents } = await supabase
    .from("event")
    .select("*")
    .eq("game_id", gameCode)
    .eq("type", "DRAW");

  return progressEvents ?? [];
}

function calculatePlayerProbabilities(
  players: Player[],
  progressEvents: GameEvent[],
) {
  return players.reduce((acc, player) => {
    const count =
      progressEvents.filter((e) => e.player_id === player.id).length ?? 0;
    return {
      ...acc,
      [player.id]: {
        player,
        count,
        probability: Math.log(count + 1.5) * -1 + 2,
      },
    };
  }, {} as Record<string, { player: Player; count: number; probability: number }>);
}

function normalizePlayerProbabilities(
  playerProbabilities: Record<
    string,
    { player: Player; count: number; probability: number }
  >,
) {
  const totalProbability = Object.values(playerProbabilities).reduce(
    (sum, p) => sum + p.probability,
    0,
  );

  return Object.values(playerProbabilities).map((p) => ({
    ...p,
    probability: p.probability / totalProbability,
  }));
}

function selectPlayerBasedOnProbability(
  normalizedPlayers: Array<{
    player: Player;
    count: number;
    probability: number;
  }>,
) {
  const shuffledPlayers = normalizedPlayers.sort(
    () => Math.random() - Math.random(),
  );
  const random = Math.random();
  let sum = 0;

  return shuffledPlayers.find((p) => {
    sum += p.probability;
    return random <= sum;
  })!;
}

export async function getGameState(gameCode: string): Promise<GameState> {
  const supabase = await createClient();

  // Fetch all required data
  await fetchGameSettings(supabase, gameCode); // Validate game exists
  const players = await fetchPlayers(supabase, gameCode);
  const latestEvent = await fetchLatestEvent(supabase, gameCode);

  if (latestEvent?.type !== "DRAW") {
    return { type: "IDLE" };
  }

  const player = players.find((p) => p.id === latestEvent.player_id);

  if (!player) {
    throw new Error("Player not found");
  }

  return {
    type: "DRAW",
    possible_players: players,
    selected_player: player,
    power_ups: [],
  };
}
