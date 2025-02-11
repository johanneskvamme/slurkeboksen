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

  // Get all players in the game
  const { data: players } = await supabase
    .from("player")
    .select("id, name")
    .eq("game_id", gameCode);

  // Get all GAME_PROGRESS events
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
  shuffledPlayers.find((p) => {
    sum += p.probability;
    return random <= sum;
  });

  return {
    type: "WAITING_FOR_NEXT_DRAW",
    possible_players: players ?? [],
  };
}
