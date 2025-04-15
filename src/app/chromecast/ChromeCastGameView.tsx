import { FC, useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import GameView from "@/components/GameView";
import { QRCode } from "@/components/QRCode";

interface GameViewProps {
  gameData: Game;
  gameState: GameState | null;
}

export const ChromeCastGameView: FC<GameViewProps> = ({
  gameData,
  gameState,
}) => {
  const [origin, setOrigin] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-green-50 to-amber-50">
      <div className="absolute left-0 top-0 h-full w-80 bg-white p-6 shadow-lg">
        <div className="space-y-6">
          <div className="flex flex-col items-center">
            <h1 className="font-display text-4xl font-bold text-emerald-800">
              Slurkeboksen
            </h1>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-emerald-800">Game: {gameData.code}</h2>
              <p className="mt-2 text-emerald-700">
                Players: {gameData.players.length}
              </p>
            </div>

            {origin && (
              <div className="rounded-xl bg-emerald-50 p-4">
                <QRCode
                  value={`${origin}/join/${gameData.code}`}
                  size={180}
                  className="mx-auto mb-2 rounded-xl bg-white p-4 shadow-lg"
                />
                <p className="text-center text-sm text-emerald-700">
                  Scan to join the game
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-4xl">
          <GameView
            gameState={gameData}
            initialState={gameState}
            theme="light"
            isChromecast={true}
          />
        </div>
      </div>
    </div>
  );
};
