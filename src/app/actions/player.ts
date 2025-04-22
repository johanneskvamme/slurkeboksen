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
  const { count } = await supabase
    .from("event")
    .select("*", { count: "exact", head: true })
    .eq("game_id", gameId)
    .eq("player_id", playerId)
    .eq("type", "DRAW");

  return count ?? 0;
}

export async function rememberPlayer(gameCode: string, playerId: string) {
  (await cookies()).set(`currentUserId-${gameCode}`, playerId);
  return undefined;
}
