"use server";

import GameInProgress from "./GameInProgress";
import { Game, GameState } from "@/types/game";
import { getGameState } from "@/app/actions/game";

interface GameComponentProps {
  gameState: Game;
}

export default async function GameComponent({ gameState }: GameComponentProps) {
  let currentState: GameState | null = null;

  if (
    gameState.next_draw_timestamp &&
    gameState.next_draw_timestamp <= Date.now()
  ) {
    currentState = await getGameState(gameState.code);
  }

  return <GameInProgress gameState={gameState} initialState={currentState} />;
}
