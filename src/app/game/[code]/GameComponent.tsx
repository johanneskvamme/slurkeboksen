"use server";

import GameLobby from "./GameLobby";
import GameInProgress from "./GameInProgress";
import { GameState } from "@/types/game";

interface GameComponentProps {
  gameState: GameState;
}

export default async function GameComponent({ gameState }: GameComponentProps) {
  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Drinking Game</h1>
      <div className="text-center mb-4">Game Code: {gameState.code}</div>

      {!gameState.is_started ? (
        <GameLobby gameState={gameState} gameCode={gameState.code} />
      ) : (
        <GameInProgress gameState={gameState} />
      )}
    </div>
  );
}
