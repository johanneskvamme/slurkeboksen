"use server";

import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { sql } from "../lib/db";
import { revalidatePath } from "next/cache";

export async function createGame(minInterval: number, maxInterval: number) {
  const gameId = nanoid(6);

  await sql(
    `
    INSERT INTO game (id, min_interval, max_interval)
    VALUES ($1, $2, $3)
  `,
    [gameId, minInterval, maxInterval],
  );
  redirect(`/game/${gameId}`);
}

export async function joinGame(gameCode: string, playerName: string) {
  // Check if game exists
  const game = await sql(
    `
    SELECT id FROM game WHERE id = $1
  `,
    [gameCode],
  );

  if (game.length > 0) {
    const playerId = nanoid();
    await sql(
      `
      INSERT INTO player (id, game_id, name)
      VALUES ($1, $2, $3)
    `,
      [playerId, gameCode, playerName],
    );
    revalidatePath(`/game/${gameCode}`);
    redirect(`/game/${gameCode}`);
  } else {
    // Handle error (game not found)
    return { error: "Game not found" };
  }
}

export async function getGame(id: string) {
  const [game] = await sql(
    `
    SELECT * FROM game WHERE id = $1
  `,
    [id],
  );

  if (!game) {
    return null;
  }

  const player = await sql(
    `
  SELECT id, name FROM player 
  WHERE game_id = $1
  ORDER BY created_at ASC
  `,
    [id],
  );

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
  const [game] = await sql(
    `
    SELECT min_interval, max_interval 
    FROM game 
    WHERE id = $1
    `,
    [gameCode],
  );

  if (!game) {
    return { error: "Game not found" };
  }

  await sql(
    `
    UPDATE game 
    SET 
      is_started = true
    WHERE id = $1
    `,
    [gameCode],
  );

  revalidatePath(`/game/${gameCode}`);
  return { success: true };
}

export async function updateGameSettings(
  code: string,
  minTime: number,
  maxTime: number,
) {
  await sql`
    UPDATE game 
    SET min_interval = ${minTime}, max_interval = ${maxTime}
    WHERE id = ${code}
  `;
}

export async function getGameState(gameCode: string) {
  const [game] = await sql`
    SELECT 
      id,
      min_interval,
      max_interval,
      is_started
    FROM game
    WHERE id = ${gameCode}
  `;

  if (!game) {
    return null;
  }

  const players = await sql(
    `
    SELECT id, name
    FROM player
    WHERE game_id = $1
  `,
    [gameCode],
  );

  return {
    code: game.id,
    is_started: game.is_started,
    min_interval: game.min_interval,
    max_interval: game.max_interval,
    players: players.map((player) => player.name),
  };
}
