"use server";

import GameLobby from "./GameLobby";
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

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Drinking Game</h1>
      <div className="text-center mb-4">Game Code: {gameState.code}</div>

      {!gameState.is_started ? (
        <GameLobby gameState={gameState} gameCode={gameState.code} />
      ) : (
        <GameInProgress gameState={gameState} initialState={currentState} />
      )}
    </div>
  );
}
