"use server";

import { createClient } from "@/lib/supabase/server";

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
      },
    });

    if (powerUpError) throw powerUpError;

    // Trigger the power-up effect
    if (powerUpId === "insta-spin") {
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

      if (!nextSpin) {
        throw new Error("No upcoming spin found");
      }

      // Update the next spin to happen now
      const { error: updateError } = await supabase
        .from("scheduled_events")
        .update({ ready_at: new Date().toISOString() })
        .eq("id", nextSpin.id);

      if (updateError) throw updateError;
    }

    return { success: true };
  } catch (error) {
    console.error("Error purchasing power-up:", error);
    return { success: false, error: "Failed to purchase power-up" };
  }
}
