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
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-amber-50">
      <div className="fixed flex h-full flex-col justify-between p-6">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-bold text-emerald-800">
            Slurkeboksen
          </h1>
          <h2 className="text-xl font-bold text-emerald-800">
            Game: {gameData.code}
          </h2>
          <p className="text-emerald-700">Players: {gameData.players.length}</p>
        </div>

        <div className="space-y-4">
          {origin && (
            <>
              <p className="text-center text-emerald-700">
                Scan to join the game
              </p>
              <QRCode
                value={`${origin}/join/${gameData.code}`}
                className="mx-auto w-fit rounded-full shadow-lg"
              />
            </>
          )}
        </div>
      </div>

      <div className="flex min-h-screen w-full items-center justify-center px-8">
        <GameView
          gameState={gameData}
          initialState={gameState}
          theme="light"
          isChromecast={true}
        />
      </div>
    </div>
  );
};
