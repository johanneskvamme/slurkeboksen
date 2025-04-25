import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";
import { Player, Group, Drawable } from "@/types/game";
import { fetchProgressEvents } from "@/app/actions/game";
import { fetchPlayers } from "@/app/actions/game";
import { handleDrinkNotification } from "@/app/actions/drink_notifications";

type ProcessResult = {
  success: boolean;
  id: number;
  game_id?: string;
  circuit_breaker?: string;
  reason?: string;
};

type ScheduledEvent = Database["public"]["Tables"]["scheduled_events"]["Row"];
type GameRow = {
  id: string;
  min_interval: number;
  max_interval: number;
  created_at: string | null;
  is_started: boolean | null;
};

// Process events from scheduled_events table
export async function POST() {
  try {
    const supabase = await createClient();
    const { data: pendingEvents, idleData } =
      await fetchPendingEvents(supabase);

    if (
      (!pendingEvents || pendingEvents.length === 0) &&
      (!idleData || idleData.length === 0)
    ) {
      return NextResponse.json({
        success: true,
        message: "No events to process",
        processed: 0,
      });
    }

    const results = await Promise.all(
      pendingEvents.map(createEventProcessor(supabase)),
    );

    const idleResults = await Promise.all(
      idleData.map(createReturnToIdleEventProcessor(supabase)),
    );

    return NextResponse.json({
      success: true,
      processed: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      circuit_breaker: results.filter((r) => r.circuit_breaker).length,
      total: results.length,
      idle_processed: idleResults.filter((r) => r.success).length,
      idle_failed: idleResults.filter((r) => !r.success).length,
      idle_total: idleResults.length,
    });
  } catch (error) {
    console.error("Error processing events:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

async function fetchPendingEvents(supabase: SupabaseClient<Database>) {
  const { data, error } = await supabase
    .from("scheduled_events")
    .select("*")
    .eq("event_data->>event_type", "DRAW")
    .is("processed_at", null)
    .lte("ready_at", new Date().toISOString())
    .limit(50);

  const { data: idleData, error: idleError } = await supabase
    .from("scheduled_events")
    .select("*")
    .eq("event_data->>event_type", "RETURN_TO_IDLE")
    .is("processed_at", null)
    .lte("ready_at", new Date().toISOString())
    .limit(50);

  if (error || idleError) {
    console.error("Error fetching pending events:", error);
    throw new Error("Failed to fetch pending events");
  }

  return { data, idleData };
}

function createEventProcessor(supabase: SupabaseClient<Database>) {
  return async (event: ScheduledEvent): Promise<ProcessResult> => {
    try {
      const validationResult = validateEventData(event);
      if (!validationResult.isValid) {
        await markEventAsProcessed(supabase, event.id);
        return {
          success: false,
          id: event.id,
          reason: validationResult.reason,
        };
      }

      const gameId = (event.event_data as { game_id: string }).game_id;
      const game = await fetchGameData(supabase, gameId);

      if (!game) {
        await markEventAsProcessed(supabase, event.id);
        return {
          success: true,
          id: event.id,
          game_id: gameId,
          circuit_breaker: "game_not_found",
        };
      }

      const circuitBreakerResult = checkCircuitBreaker(game);
      if (circuitBreakerResult.shouldBreak) {
        console.log(
          `Circuit breaker triggered for game ${gameId}: ${circuitBreakerResult.reason}`,
        );
        // Clean up all game data when circuit breaker is triggered
        await cleanupGameData(supabase, gameId);
        await markEventAsProcessed(supabase, event.id);
        return {
          success: true,
          id: event.id,
          game_id: gameId,
          circuit_breaker: circuitBreakerResult.reason,
        };
      }

      await processDrawEvent(supabase, gameId);
      await scheduleNextDraw(supabase, game);
      await markEventAsProcessed(supabase, event.id);

      return { success: true, id: event.id, game_id: gameId };
    } catch (error) {
      console.error(`Error processing event ${event.id}:`, error);
      return { success: false, id: event.id, reason: "exception" };
    }
  };
}

function createReturnToIdleEventProcessor(supabase: SupabaseClient<Database>) {
  return async (event: ScheduledEvent): Promise<ProcessResult> => {
    try {
      const gameId = (event.event_data as { game_id: string }).game_id;
      const game = await fetchGameData(supabase, gameId);

      if (!game) {
        await markEventAsProcessed(supabase, event.id);
        return {
          success: true,
          id: event.id,
          game_id: gameId,
          circuit_breaker: "game_not_found",
        };
      }

      await processReturnToIdleEvent(supabase, gameId);
      await markEventAsProcessed(supabase, event.id);

      return { success: true, id: event.id, game_id: gameId };
    } catch (error) {
      console.error(`Error processing event ${event.id}:`, error);
      return { success: false, id: event.id, reason: "exception" };
    }
  };
}

/**
 * Cleans up all data related to a game when the circuit breaker is triggered.
 * Deletes events, players, images, and the game itself in the correct order
 * to maintain referential integrity.
 */
async function cleanupGameData(
  supabase: SupabaseClient<Database>,
  gameId: string,
): Promise<void> {
  console.log(`Cleaning up data for game ${gameId}...`);

  try {
    // 1. Delete all events for the game
    const { error: eventError } = await supabase
      .from("event")
      .delete()
      .eq("game_id", gameId);

    if (eventError) {
      console.error(`Error deleting events for game ${gameId}:`, eventError);
      // Continue with cleanup despite error
    } else {
      console.log(`Deleted events for game ${gameId}`);
    }

    // 2. Fetch players to get their IDs first (needed for deleting images)
    let players: Player[] = [];
    try {
      players = await fetchPlayers(supabase, gameId);
    } catch (err) {
      console.error(`Error fetching players for game ${gameId}:`, err);
      // Continue with empty players array
    }

    const playerIds = players.map((player) => player.id);

    // 3. Delete all associated images from storage
    if (playerIds.length > 0) {
      const deletePromises = playerIds.map(async (playerId) => {
        try {
          const { error: storageError } = await supabase.storage
            .from("player_images")
            .remove([`${gameId}/${playerId}.jpg`]);

          if (storageError && storageError.message !== "Object not found") {
            console.error(
              `Error deleting image for player ${playerId}:`,
              storageError,
            );
          }
        } catch (err) {
          console.error(
            `Exception deleting image for player ${playerId}:`,
            err,
          );
        }
      });

      // Wait for all image deletions to complete (or fail)
      await Promise.allSettled(deletePromises);
      console.log(
        `Attempted to delete images for ${playerIds.length} players from game ${gameId}`,
      );
    }

    // 4. Delete all players for the game
    const { error: playerError } = await supabase
      .from("player")
      .delete()
      .eq("game_id", gameId);

    if (playerError) {
      console.error(`Error deleting players for game ${gameId}:`, playerError);
      // Continue with cleanup despite error
    } else {
      console.log(`Deleted ${playerIds.length} players for game ${gameId}`);
    }

    // 5. Delete any pending scheduled events for the game
    try {
      const { error: scheduledEventError } = await supabase
        .from("scheduled_events")
        .delete()
        .eq("event_data->game_id", gameId)
        .is("processed_at", null);

      if (scheduledEventError) {
        console.error(
          `Error deleting scheduled events for game ${gameId}:`,
          scheduledEventError,
        );
      } else {
        console.log(`Deleted pending scheduled events for game ${gameId}`);
      }
    } catch (err) {
      console.error(
        `Exception deleting scheduled events for game ${gameId}:`,
        err,
      );
    }

    // 6. Finally, delete the game itself
    const { error: gameError } = await supabase
      .from("game")
      .delete()
      .eq("id", gameId);

    if (gameError) {
      console.error(`Error deleting game ${gameId}:`, gameError);
    } else {
      console.log(`Successfully deleted game ${gameId}`);
    }

    console.log(`Cleanup completed for game ${gameId}`);
  } catch (error) {
    console.error(`Error during cleanup of game ${gameId}:`, error);
    // We don't throw here to avoid breaking the event processing flow
  }
}

function validateEventData(event: ScheduledEvent) {
  const eventData = event.event_data as {
    game_id?: string;
    event_type?: string;
  };

  if (!eventData?.game_id) {
    console.error("Event missing game_id:", event);
    return { isValid: false, reason: "missing_game_id" };
  }

  return { isValid: true };
}

async function fetchGameData(
  supabase: SupabaseClient<Database>,
  gameId: string,
): Promise<GameRow | null> {
  const { data: game, error } = await supabase
    .from("game")
    .select("id, min_interval, max_interval, created_at, is_started")
    .eq("id", gameId)
    .single();

  if (error) {
    console.error("Error fetching game:", error);
    return null;
  }

  return game;
}

function checkCircuitBreaker(game: GameRow) {
  const gameCreatedAt = new Date(game.created_at || Date.now());
  const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);

  if (gameCreatedAt < twelveHoursAgo) {
    console.log(
      "Circuit breaker: Game is older than 12 hours, stopping event chain",
    );

    return { shouldBreak: true, reason: "game_too_old" };
  }

  return { shouldBreak: false };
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

async function processDrawEvent(
  supabase: SupabaseClient<Database>,
  gameId: string,
) {
  // Fetch all players and groups
  const players = await fetchPlayers(supabase, gameId);
  const { data: groups } = await supabase
    .from("group")
    .select("*")
    .eq("game_id", gameId);

  if (!groups) {
    throw new Error("Failed to fetch groups");
  }

  const progressEvents = await fetchProgressEvents(supabase, gameId);

  // Calculate probabilities for both players and groups
  const playerProbabilities = calculatePlayerProbabilities(
    players,
    progressEvents,
  );
  const groupProbabilities = calculateGroupProbabilities(
    groups,
    players,
    progressEvents,
  );

  // Combine and normalize all probabilities
  const allDrawables = [
    ...Object.values(playerProbabilities).map((p) => ({
      drawable: p.player,
      probability: p.probability,
    })),
    ...Object.values(groupProbabilities),
  ];
  const normalizedDrawables = normalizeDrawableProbabilities(allDrawables);
  const selected = selectDrawableBasedOnProbability(normalizedDrawables);

  // Create the draw event
  const eventData = {
    game_id: gameId,
    type: "DRAW",
    event_data: null,
  } as const;

  if ("image_url" in selected.drawable) {
    // Grupper har ikke bilder, aka er dette en spiller.
    const { error } = await supabase.from("event").insert({
      ...eventData,
      player_id: selected.drawable.id,
    });

    if (error) {
      console.error("Error creating draw event:", error);
      throw new Error("Failed to create draw event");
    }

    await handleDrinkNotification(gameId, selected.drawable.id);
  } else {
    const { data: playersInGroup } = await supabase
      .from("group_user")
      .select("player_id")
      .eq("group_id", selected.drawable.id);

    const playerEventInsertions =
      playersInGroup?.map(({ player_id }) => ({
        ...eventData,
        player_id,
        group_id: selected.drawable.id,
      })) ?? [];

    const { error: player_error } = await supabase
      .from("event")
      .insert(playerEventInsertions);

    const { error } = await supabase.from("event").insert({
      ...eventData,
      group_id: selected.drawable.id,
    });

    if (player_error) {
      console.error("Error creating draw event:", player_error);
      throw new Error("Failed to create draw event");
    }

    if (error) {
      console.error("Error creating draw event:", error);
      throw new Error("Failed to create draw event");
    }

    playersInGroup?.forEach(async ({ player_id }) => {
      await handleDrinkNotification(gameId, player_id);
    });
  }
}

function calculateGroupProbabilities(
  groups: Group[],
  players: Player[],
  progressEvents: GameEvent[],
) {
  return groups.reduce(
    (acc, group) => {
      // Get all players in this group
      const groupPlayers = players.filter((player) =>
        progressEvents.some(
          (e) => e.player_id === player.id && e.group_id === group.id,
        ),
      );

      // Calculate average probability of players in the group
      const totalProbability = groupPlayers.reduce((sum, player) => {
        const playerEvents = progressEvents.filter(
          (e) => e.player_id === player.id,
        );
        return sum + 1 / (playerEvents.length + 1);
      }, 0);

      const avgProbability =
        groupPlayers.length > 0 ? totalProbability / groupPlayers.length : 1;

      return {
        ...acc,
        [group.id]: {
          drawable: group,
          probability: avgProbability,
        },
      };
    },
    {} as Record<number, { drawable: Group; probability: number }>,
  );
}

function normalizeDrawableProbabilities(
  drawables: Array<{ drawable: Drawable; probability: number }>,
) {
  const totalProbability = drawables.reduce((sum, d) => sum + d.probability, 0);

  return drawables.map((d) => ({
    ...d,
    probability: d.probability / totalProbability,
  }));
}

function selectDrawableBasedOnProbability(
  normalizedDrawables: Array<{ drawable: Drawable; probability: number }>,
) {
  const shuffledDrawables = normalizedDrawables.sort(
    () => Math.random() - Math.random(),
  );
  const random = Math.random();
  let sum = 0;

  return shuffledDrawables.find((d) => {
    sum += d.probability;
    return random <= sum;
  })!;
}

async function processReturnToIdleEvent(
  supabase: SupabaseClient<Database>,
  gameId: string,
) {
  const { error } = await supabase.from("event").insert({
    game_id: gameId,
    type: "RETURN_TO_IDLE",
    event_data: null,
  });

  if (error) {
    console.error("Error processing return to idle event:", error);
  }
}

function calculatePlayerProbabilities(
  players: Player[],
  progressEvents: GameEvent[],
) {
  return players.reduce(
    (acc, player) => {
      const count =
        progressEvents.filter((e) => e.player_id === player.id).length ?? 0;
      return {
        ...acc,
        [player.id]: {
          player,
          count,
          probability: 1 / (count + 1),
        },
      };
    },
    {} as Record<
      string,
      { player: Player; count: number; probability: number }
    >,
  );
}

async function scheduleNextDraw(
  supabase: SupabaseClient<Database>,
  game: GameRow,
) {
  const drawTime = calculateDrawTime(game.min_interval, game.max_interval);

  await scheduleReturnToIdle(supabase, game, drawTime);

  const { error } = await supabase.from("scheduled_events").insert({
    ready_at: drawTime.iso,
    event_data: {
      game_id: game.id,
      event_type: "DRAW",
    },
  });

  if (error) {
    console.error("Error scheduling next draw:", error);
    // Non-critical error, don't throw
  }
}

async function scheduleReturnToIdle(
  supabase: SupabaseClient<Database>,
  game: GameRow,
  drawTime: { futureDate: Date; iso: string; cron: string },
) {
  const futureDate = new Date(drawTime.futureDate.getTime() + 1000 * 30);

  const { error } = await supabase.from("scheduled_events").insert({
    ready_at: futureDate.toISOString(),
    event_data: {
      game_id: game.id,
      event_type: "RETURN_TO_IDLE",
    },
  });

  if (error) {
    console.error("Error scheduling return to idle:", error);
    // Non-critical error, don't throw
  }
}

async function markEventAsProcessed(
  supabase: SupabaseClient<Database>,
  eventId: number,
) {
  return await supabase
    .from("scheduled_events")
    .update({ processed_at: new Date().toISOString() })
    .eq("id", eventId);
}

function calculateDrawTime(minInterval: number, maxInterval: number) {
  const random = Math.random();
  const drawTime = minInterval + (maxInterval - minInterval) * random;
  const futureDate = new Date(Date.now() + drawTime * 1000);
  return {
    futureDate,
    iso: futureDate.toISOString(),
    cron: `${futureDate.getMinutes()} ${futureDate.getHours()} ${futureDate.getDate()} ${futureDate.getMonth() + 1} *`,
  };
}
