"use server";

import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { Game, GameState, Player } from "@/types/game";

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

  const { error: eventError } = await supabase.from("event").insert({
    game_id: gameCode,
    type: "GAME_STARTED",
    event_data: {
      draw_time: calculateDrawTime(game.min_interval, game.max_interval),
    },
  });

  if (eventError) throw eventError;

  revalidatePath(`/game/${gameCode}`);
  return { success: true };
}

function calculateDrawTime(minInterval: number, maxInterval: number) {
  const random = Math.random();
  const drawTime = minInterval + (maxInterval - minInterval) * random;
  return new Date(Date.now() + drawTime * 1000).toISOString();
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

export async function getGameState(gameCode: string): Promise<GameState> {
  const supabase = await createClient();

  // Get game settings
  const { data: game, error: gameError } = await supabase
    .from("game")
    .select("min_interval, max_interval")
    .eq("id", gameCode)
    .single();

  if (gameError || !game) {
    throw new Error("Game not found");
  }

  const { data: players } = await supabase
    .from("player")
    .select("id, name")
    .eq("game_id", gameCode);

  const { data: latestEvent } = await supabase
    .from("event")
    .select("*")
    .eq("game_id", gameCode)
    .in("type", ["GAME_STARTED", "GAME_PROGRESS"])
    .order("timestamp", { ascending: false })
    .limit(1);

  const eventData = latestEvent?.[0]?.event_data;
  const drawTime = isEventWithDrawTime(eventData)
    ? new Date(eventData.draw_time).getTime()
    : undefined;

  const drawTimeInfo = drawTime
    ? {
        drawTime,
        timeUntilDraw: drawTime - Date.now(),
      }
    : null;

  if (
    drawTimeInfo?.timeUntilDraw !== undefined &&
    drawTimeInfo.timeUntilDraw > 30000
  ) {
    return { type: "IDLE" };
  }

  // Get all progress events for player selection
  const { data: progressEvents } = await supabase
    .from("event")
    .select("*")
    .eq("game_id", gameCode)
    .eq("type", "GAME_PROGRESS");

  // Count progress events per player
  const playerCounts =
    players?.reduce((acc, player) => {
      const count =
        progressEvents?.filter((e) => e.player_id === player.id).length ?? 0;
      return {
        ...acc,
        [player.id]: {
          player,
          count,
          probability: Math.log(count + 1.5) * -1 + 2,
        },
      };
    }, {} as Record<string, { player: Player; count: number; probability: number }>) ??
    {};

  // Normalize probabilities to sum to 1
  const totalProbability = Object.values(playerCounts).reduce(
    (sum, p) => sum + p.probability,
    0,
  );

  const normalizedPlayers = Object.values(playerCounts).map((p) => ({
    ...p,
    probability: p.probability / totalProbability,
  }));

  // Shuffle and select based on probability
  const shuffledPlayers = normalizedPlayers.sort(
    () => Math.random() - Math.random(),
  );
  const random = Math.random();
  let sum = 0;
  const selected = shuffledPlayers.find((p) => {
    sum += p.probability;
    return random <= sum;
  });

  if (
    drawTimeInfo?.timeUntilDraw !== undefined &&
    drawTimeInfo.timeUntilDraw <= 0 &&
    selected
  ) {
    await supabase.from("event").insert({
      game_id: gameCode,
      player_id: selected.player.id,
      type: "GAME_PROGRESS",
      event_data: {
        draw_time: calculateDrawTime(game.min_interval, game.max_interval),
      },
    });

    return {
      type: "DRAW",
      possible_players: players ?? [],
      selected_player: selected.player,
      power_ups: [],
    };
  }

  return {
    type: "WAITING_FOR_NEXT_DRAW",
    possible_players: players ?? [],
  };
}
