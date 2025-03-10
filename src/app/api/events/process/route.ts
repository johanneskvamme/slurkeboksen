import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

// Process events from scheduled_events table
export async function POST() {
  try {
    const supabase = await createClient();

    // Get unprocessed events from the database
    const { data: pendingEvents, error: fetchError } = await supabase
      .from("scheduled_events")
      .select("*")
      .is("processed_at", null)
      .lte("ready_at", new Date().toISOString())
      .limit(50);

    if (fetchError) {
      console.error("Error fetching pending events:", fetchError);
      return NextResponse.json(
        { error: "Failed to fetch pending events" },
        { status: 500 }
      );
    }

    if (!pendingEvents || pendingEvents.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No events to process",
        processed: 0,
      });
    }

    console.log(`Processing ${pendingEvents.length} events`);

    // Process the events in parallel and collect results
    const results = await Promise.all(
      pendingEvents.map(processEvent(supabase))
    );

    return NextResponse.json({
      success: true,
      processed: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      circuit_breaker: results.filter((r) => r.circuit_breaker).length,
      total: results.length,
    });
  } catch (error) {
    console.error("Error processing events:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Factory function that returns an event processor function
function processEvent(supabase: SupabaseClient<Database>) {
  return async (
    event: Database["public"]["Tables"]["scheduled_events"]["Row"]
  ) => {
    try {
      // Extract event data
      const eventData = event.event_data as {
        game_id: string;
        event_type: string;
      };

      // Check if this event has game_id
      if (!eventData.game_id) {
        console.error("Event missing game_id:", event);

        // Mark invalid event as processed to avoid reprocessing
        await markEventAsProcessed(supabase, event.id);

        return { success: false, id: event.id, reason: "missing_game_id" };
      }

      // Create DRAW event in the event table
      const { error: eventError } = await supabase.from("event").insert({
        game_id: eventData.game_id,
        player_id: null, // No player for draw events
        type: "DRAW",
        event_data: null, // No additional data for now
      });

      if (eventError) {
        console.error("Error creating draw event:", eventError);
        return {
          success: false,
          id: event.id,
          reason: "event_creation_failed",
        };
      }

      // Get game data including creation time
      const { data: game, error: gameError } = await supabase
        .from("game")
        .select("min_interval, max_interval, created_at")
        .eq("id", eventData.game_id)
        .single();

      if (gameError || !game) {
        console.error("Error fetching game:", gameError);

        // Mark as processed but don't schedule next event
        await markEventAsProcessed(supabase, event.id);

        return {
          success: true,
          id: event.id,
          game_id: eventData.game_id,
          circuit_breaker: "game_not_found",
        };
      }

      // Circuit breaker: Check if game is older than 12 hours
      const gameCreatedAt = new Date(game.created_at || Date.now());
      const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);

      if (gameCreatedAt < twelveHoursAgo) {
        console.log(
          `Circuit breaker: Game ${eventData.game_id} is older than 12 hours, stopping event chain`
        );

        // Mark as processed but don't schedule next event
        await markEventAsProcessed(supabase, event.id);

        return {
          success: true,
          id: event.id,
          game_id: eventData.game_id,
          circuit_breaker: "game_too_old",
        };
      }

      // Schedule next draw event
      const { error: scheduleError } = await supabase
        .from("scheduled_events")
        .insert({
          ready_at: calculateDrawTime(game.min_interval, game.max_interval).iso,
          event_data: {
            game_id: eventData.game_id,
            event_type: "DRAW",
          },
        });

      if (scheduleError) {
        console.error("Error scheduling next draw:", scheduleError);
        // Continue processing - scheduling next draw isn't critical for current event
      }

      // Mark this event as processed
      const { error: updateError } = await markEventAsProcessed(
        supabase,
        event.id
      );

      if (updateError) {
        console.error("Error marking event as processed:", updateError);
        return {
          success: false,
          id: event.id,
          reason: "marking_processed_failed",
        };
      }

      return { success: true, id: event.id, game_id: eventData.game_id };
    } catch (error) {
      console.error(`Error processing event ${event.id}:`, error);
      return { success: false, id: event.id, reason: "exception" };
    }
  };
}

// Helper function to mark an event as processed
async function markEventAsProcessed(
  supabase: SupabaseClient<Database>,
  eventId: number
) {
  return await supabase
    .from("scheduled_events")
    .update({ processed_at: new Date().toISOString() })
    .eq("id", eventId);
}

// Helper function to calculate next draw time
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
