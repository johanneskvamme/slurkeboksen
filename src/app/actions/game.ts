"use server";

import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { Game, GameState, Player, Drawable, PowerUp } from "@/types/game";
import { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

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
): Promise<string> {
  const supabase = await createClient();
  const playerId = nanoid(10);

  const { error } = await supabase.from("player").insert({
    id: playerId,
    name: playerName,
    game_id: gameCode,
  });

  (await cookies()).set(`currentUserId-${gameCode}`, playerId, {
    maxAge: 43200,
  });

  if (error) throw error;

  return playerId;
}

export async function getGame(id: string): Promise<Game> {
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
    .select("id, name, image_url")
    .eq("game_id", id)
    .order("created_at", { ascending: true });

  if (playerError) throw playerError;

  return {
    code: game.id,
    min_interval: game.min_interval,
    max_interval: game.max_interval,
    is_started: game.is_started ?? false,
    players: players,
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
    cron: `${futureDate.getMinutes()} ${futureDate.getHours()} ${futureDate.getDate()} ${futureDate.getMonth() + 1} *`,
  };
}

interface ScheduledEvent {
  id: number;
  created_at: string;
  ready_at: string;
  processed_at: string | null;
  event_data: {
    game_id: string;
    event_type: "DRAW" | "RETURN_TO_IDLE";
  };
}

export async function updateGameSettings(
  code: string,
  minTime: number,
  maxTime: number,
) {
  const supabase = await createClient();

  // First update the game settings
  const { error } = await supabase
    .from("game")
    .update({
      min_interval: minTime,
      max_interval: maxTime,
    })
    .eq("id", code);

  if (error) throw error;

  // Check if the game is started
  const { data: game } = await supabase
    .from("game")
    .select("is_started")
    .eq("id", code)
    .single();

  if (!game?.is_started) {
    return;
  }

  // Get both the draw and return to idle events
  const { data: scheduledEvents } = await supabase
    .from("scheduled_events")
    .select("*")
    .eq("event_data->>game_id", code)
    .is("processed_at", null)
    .in("event_data->>event_type", ["DRAW", "RETURN_TO_IDLE"]);

  if (!scheduledEvents?.length) {
    return;
  }

  const drawEvent = scheduledEvents.find(
    (event) => (event as ScheduledEvent).event_data.event_type === "DRAW",
  ) as ScheduledEvent | undefined;
  const idleEvent = scheduledEvents.find(
    (event) =>
      (event as ScheduledEvent).event_data.event_type === "RETURN_TO_IDLE",
  ) as ScheduledEvent | undefined;

  if (!drawEvent) {
    return;
  }

  // Calculate new draw time
  const newDrawTime = calculateDrawTime(minTime, maxTime);
  // Update the draw event with new time
  await supabase
      .from("scheduled_events")
      .update({
        ready_at: newDrawTime.iso,
      })
      .eq("id", drawEvent.id);

    if (idleEvent) {
      const newIdleTime = new Date(newDrawTime.iso);
      newIdleTime.setSeconds(newIdleTime.getSeconds() + 30);

      await supabase
        .from("scheduled_events")
        .update({
          ready_at: newIdleTime.toISOString(),
        })
        .eq("id", idleEvent.id);
  }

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
  group_id?: number;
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
    .select("id, name, image_url")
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

export async function getGameState(gameCode: string): Promise<GameState> {
  const supabase = await createClient();

  // Fetch all required data
  await fetchGameSettings(supabase, gameCode); // Validate game exists
  const players = await fetchPlayers(supabase, gameCode);
  const { data: groups } = await supabase
    .from("group")
    .select("*")
    .eq("game_id", gameCode);
  const latestEvent = await fetchLatestEvent(supabase, gameCode);

  if (latestEvent?.type !== "DRAW") {
    return { type: "IDLE" };
  } else if (
    latestEvent?.type === "DRAW" &&
    latestEvent.player_id &&
    latestEvent.group_id
  ) {
    // If both are set, that indicates a group draw which registered for each player, which should not trigger a draw
    return { type: "IDLE" };
  }
  // Combine players and groups into possible drawables
  const possibleDrawables: Drawable[] = [...players, ...(groups || [])];

  if (latestEvent.player_id) {
    const player = players.find((p) => p.id === latestEvent.player_id);
    if (!player) {
      throw new Error("Player not found");
    }

    // Check for active splash power-up
    const { data: splashPowerUp } = await supabase
      .from("event")
      .select("id, event_data")
      .eq("game_id", gameCode)
      .eq("player_id", latestEvent.player_id)
      .eq("type", "POWER-UP")
      .eq("event_data->>power_up_id", "splash")
      .eq("event_data->>is_active", "true")
      .single();

    const powerUps: PowerUp[] = [];
    if (splashPowerUp) {
      // Find the player's position in the array
      const playerIndex = players.findIndex(
        (p) => p.id === latestEvent.player_id,
      );
      if (playerIndex !== -1) {
        // Get the players on either side
        const leftPlayer =
          possibleDrawables[
            (playerIndex - 1 + possibleDrawables.length) %
              possibleDrawables.length
          ];
        const rightPlayer =
          possibleDrawables[(playerIndex + 1) % possibleDrawables.length];

        // Add splash power-up with the affected players
        powerUps.push({
          type: "SPLASH",
          radius: 1,
          affectedPlayers: [leftPlayer, rightPlayer],
        });

        // Deactivate the power-up after use
        await supabase
          .from("event")
          .update({
            event_data: {
              ...(splashPowerUp.event_data as {
                power_up_id: string;
                cost: number;
                is_active: string;
              }),
              is_active: "false",
            },
          })
          .eq("id", splashPowerUp.id);
      }
    }

    return {
      type: "DRAW",
      possible_drawables: possibleDrawables,
      selected_drawable: player,
      power_ups: powerUps,
    };
  } else if (latestEvent.group_id) {
    const group = groups?.find((g) => g.id === latestEvent.group_id);
    if (!group) {
      throw new Error("Group not found");
    }
    return {
      type: "DRAW",
      possible_drawables: possibleDrawables,
      selected_drawable: group,
      power_ups: [],
    };
  }

  throw new Error("Invalid draw event - neither player nor group selected");
}
