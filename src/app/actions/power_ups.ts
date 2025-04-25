"use server";

import { createClient } from "@/lib/supabase/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

async function handleInstaSpin(
  supabase: SupabaseClient<Database>,
  gameId: string,
) {
  // Find and update the next scheduled spin
  const { data: nextSpin } = await supabase
    .from("scheduled_events")
    .select("id")
    .eq("event_data->>event_type", "DRAW")
    .eq("event_data->>game_id", gameId)
    .is("processed_at", null)
    .order("ready_at", { ascending: true })
    .limit(1)
    .single();

  const { data: nextBackToIdle } = await supabase
    .from("scheduled_events")
    .select("id")
    .eq("event_data->>event_type", "RETURN_TO_IDLE")
    .eq("event_data->>game_id", gameId)
    .is("processed_at", null)
    .order("ready_at", { ascending: true })
    .limit(1)
    .single();

  if (!nextSpin || !nextBackToIdle) {
    throw new Error("No upcoming spin or back-to-idle found");
  }

  // Update the next spin to happen now
  const { error: updateError } = await supabase
    .from("scheduled_events")
    .update({ ready_at: new Date().toISOString() })
    .eq("id", nextSpin.id);

  const { error: updateBackToIdleError } = await supabase
    .from("scheduled_events")
    .update({ ready_at: new Date().toISOString() })
    .eq("id", nextBackToIdle.id);

  if (updateError) throw updateError;
  if (updateBackToIdleError) throw updateBackToIdleError;
}

// Splash power-up effect is handled in getGameState
async function handleSplash() {
  return;
}

export async function purchasePowerUp(
  gameId: string,
  playerId: string,
  powerUpId: string,
  cost: number,
) {
  const supabase = await createClient();

  try {
    // Create a POWER-UP event to track the purchase
    const { error: powerUpError } = await supabase.from("event").insert({
      game_id: gameId,
      player_id: playerId,
      type: "POWER-UP",
      event_data: {
        power_up_id: powerUpId,
        cost: cost,
        is_active: "true",
      },
    });

    if (powerUpError) throw powerUpError;

    // Trigger the appropriate power-up effect
    switch (powerUpId) {
      case "insta-spin":
        await handleInstaSpin(supabase, gameId);
        break;
      case "splash":
        await handleSplash();
        break;
      default:
        throw new Error(`Unknown power-up: ${powerUpId}`);
    }

    return { success: true };
  } catch (error) {
    console.error("Error purchasing power-up:", error);
    return { success: false, error: "Failed to purchase power-up" };
  }
}
