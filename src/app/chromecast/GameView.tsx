import { FC } from "react";
import { Game, GameState } from "@/types/game";
import GameInProgress from "../game/[code]/GameInProgress";
import { WaitingForGameStart } from "./WaitingForGameStart";
import { QRCodeSVG } from "qrcode.react";

interface GameViewProps {
  gameData: Game;
  gameState: GameState | null;
}

export const ChromeCastGameView: FC<GameViewProps> = ({
  gameData,
  gameState,
}) => {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Absolute positioned sidebar */}
      <div className="absolute left-0 top-0 h-full w-64 bg-gray-800 p-6">
        <div>
          <h1 className="text-xl font-bold">Game: {gameData.code}</h1>
          <p className="mt-2 text-gray-300">
            Players: {gameData.players.length}
          </p>
          <QRCodeSVG
            className="mt-4"
            value={`${origin}/join/${gameData.code}`}
            size={180}
          />
        </div>
      </div>

      {/* Centered game content */}
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-4xl px-6">
          {gameState ? (
            <GameInProgress gameState={gameData} initialState={gameState} />
          ) : (
            <WaitingForGameStart />
          )}
        </div>
      </div>
    </div>
  );
};
