"use server";

import { createClient } from "@/lib/supabase/server";
import { Player } from "@/types/game";

export async function getPlayer(playerId: string): Promise<Player | null> {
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
  playerId: string
): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("event")
    .select("*", { count: "exact", head: true })
    .eq("game_id", gameId)
    .eq("player_id", playerId)
    .eq("type", "DRAW");

  return count ?? 0;
}
