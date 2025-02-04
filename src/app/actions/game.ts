"use server"

import { query } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createGame(minTime: number, maxTime: number): Promise<string> {
  const code = generateCode()
  await query("INSERT INTO Game (code, min_time, max_time) VALUES ($1, $2, $3)", [code, minTime, maxTime])
  revalidatePath("/game/[code]")
  return code
}

export async function joinGame(code: string, playerName: string): Promise<boolean> {
  const game = await query("SELECT id FROM Game WHERE code = $1", [code])
  if (game.rows.length === 0) return false

  try {
    await query("INSERT INTO Player (game_id, name) VALUES ($1, $2)", [game.rows[0].id, playerName])
    revalidatePath("/game/[code]")
    return true
  } catch (error) {
    console.error("Error joining game:", error)
    return false
  }
}

export async function startGame(code: string): Promise<void> {
  await query(
    "UPDATE Game SET is_started = TRUE, time_until_next_draw = floor(random() * (max_time - min_time + 1) + min_time) WHERE code = $1",
    [code],
  )
  revalidatePath("/game/[code]")
}

export async function drawPlayer(code: string): Promise<string | null> {
  const game = await query("SELECT id, min_time, max_time FROM Game WHERE code = $1", [code])
  if (game.rows.length === 0) return null

  const players = await query("SELECT id, name FROM Player WHERE game_id = $1", [game.rows[0].id])
  if (players.rows.length === 0) return null

  const randomPlayer = players.rows[Math.floor(Math.random() * players.rows.length)]
  await query("INSERT INTO Event (game_id, player_id) VALUES ($1, $2)", [game.rows[0].id, randomPlayer.id])
  const newTime = Math.floor(
    Math.random() * (game.rows[0].max_time - game.rows[0].min_time + 1) + game.rows[0].min_time,
  )
  await query("UPDATE Game SET time_until_next_draw = $1 WHERE id = $2", [newTime, game.rows[0].id])
  revalidatePath("/game/[code]")
  return randomPlayer.name
}

export async function getGameState(code: string): Promise<any> {
  const game = await query("SELECT * FROM Game WHERE code = $1", [code])
  if (game.rows.length === 0) return null

  const players = await query("SELECT name FROM Player WHERE game_id = $1", [game.rows[0].id])
  const lastEvent = await query(
    "SELECT p.name FROM Event e JOIN Player p ON e.player_id = p.id WHERE e.game_id = $1 ORDER BY e.timestamp DESC LIMIT 1",
    [game.rows[0].id],
  )

  return {
    ...game.rows[0],
    players: players.rows.map((p) => p.name),
    selectedPlayer: lastEvent.rows[0]?.name || null,
  }
}

export async function updateGameTime(code: string, newTime: number): Promise<void> {
  await query("UPDATE Game SET time_until_next_draw = $1 WHERE code = $2", [newTime, code])
  revalidatePath("/game/[code]")
}

function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

