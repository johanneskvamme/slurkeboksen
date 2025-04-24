"use server";

import { createClient } from "@/lib/supabase/server";
import { Player } from "@/types/game";
import { cookies } from "next/headers";

export async function getPlayer(
  playerId: string | undefined,
): Promise<Player | null> {
  if (!playerId) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("player")
    .select("id, name, image_url")
    .eq("id", playerId)
    .single();

  return data;
}

export async function getPlayerDrinkCount(
  gameId: string,
  playerId: string | undefined,
): Promise<number> {
  if (!playerId) {
    return 0;
  }

  const supabase = await createClient();

  // Get count of all DRAW events
  const { count: drawCount } = await supabase
    .from("event")
    .select("*", { count: "exact", head: true })
    .eq("game_id", gameId)
    .eq("player_id", playerId)
    .eq("type", "DRAW");

  // Get all POWER-UP events and sum their costs
  const { data: powerUpEvents } = await supabase
    .from("event")
    .select("event_data")
    .eq("game_id", gameId)
    .eq("player_id", playerId)
    .eq("type", "POWER-UP");

  const powerUpCost =
    powerUpEvents?.reduce((total, event) => {
      const cost = (event.event_data as { cost: number })?.cost ?? 0;
      return total + cost;
    }, 0) ?? 0;

  return (drawCount ?? 0) - powerUpCost;
}

export async function rememberPlayer(gameCode: string, playerId: string) {
  (await cookies()).set(`currentUserId-${gameCode}`, playerId);
  return undefined;
}
