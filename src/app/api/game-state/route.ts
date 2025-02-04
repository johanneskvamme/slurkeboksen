import { NextResponse } from "next/server"
import { getGameState } from "@/app/actions/game"

export async function GET() {
  const gameState = await getGameState()
  return NextResponse.json(gameState)
}

