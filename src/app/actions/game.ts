"use server";

import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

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

export async function joinGame(gameCode: string, playerName: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("player").insert({
    id: nanoid(10),
    name: playerName,
    game_id: gameCode,
  });

  if (error) throw error;

  revalidatePath(`/game/${gameCode}`);
}

export async function getGame(id: string) {
  const supabase = await createClient();

  const { data: game, error: gameError } = await supabase
    .from("game")
    .select("*")
    .eq("id", id)
    .single();

  if (gameError || !game) {
    return null;
  }

  const { data: player, error: playerError } = await supabase
    .from("player")
    .select("id, name")
    .eq("game_id", id)
    .order("created_at", { ascending: true });

  if (playerError) throw playerError;

  return {
    id: game.id,
    minInterval: game.min_interval,
    maxInterval: game.max_interval,
    player: player.map((player) => ({
      id: player.id,
      name: player.name,
    })),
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
  revalidatePath(`/game/${gameCode}`);
  return { success: true };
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

export async function getGameState(gameCode: string) {
  const supabase = await createClient();

  const { data: game, error: gameError } = await supabase
    .from("game")
    .select("*")
    .eq("id", gameCode)
    .single();

  if (gameError || !game) {
    return null;
  }

  const { data: players, error: playersError } = await supabase
    .from("player")
    .select("id, name")
    .eq("game_id", gameCode)
    .order("created_at", { ascending: true });

  if (playersError) throw playersError;

  return {
    code: game.id,
    is_started: game.is_started,
    min_interval: game.min_interval,
    max_interval: game.max_interval,
    players: players,
  };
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
