import { FC } from "react";
import { Game, GameState } from "@/types/game";
import GameInProgress from "../game/[code]/GameInProgress";
import { WaitingForGameStart } from "./WaitingForGameStart";

interface GameViewProps {
  gameData: Game;
  gameState: GameState | null;
}

export const GameView: FC<GameViewProps> = ({ gameData, gameState }) => {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Game: {gameData.code}</h1>
          <p className="text-gray-300">Players: {gameData.players.length}</p>
        </div>

        {gameState ? (
          <GameInProgress gameState={gameData} initialState={gameState} />
        ) : (
          <WaitingForGameStart />
        )}
      </div>
    </div>
  );
};
