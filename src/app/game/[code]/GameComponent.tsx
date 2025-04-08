"use server";

import { getGameState } from "@/app/actions/game";
import GameInProgress from "./GameInProgress";
import { Game } from "@/types/game";

interface GameComponentProps {
  gameState: Game;
}

export default async function GameComponent({ gameState }: GameComponentProps) {
  const currentState = await getGameState(gameState.code);
  return <GameInProgress gameState={gameState} initialState={currentState} />;
}
