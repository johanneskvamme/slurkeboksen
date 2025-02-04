import GameComponent from "./GameComponent"
import { getGameState } from "@/app/actions/game"

export default async function GamePage({ params }: { params: { code: string } }) {
  const gameState = await getGameState(params.code)

  if (!gameState) {
    return <div>Game not found</div>
  }

  return <GameComponent initialState={gameState} />
}

