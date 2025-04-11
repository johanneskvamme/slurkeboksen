"use client";

import { GameActions } from "@/components/GameActions";
import { Game } from "@/types/game";
import { useRouter } from "next/navigation";
import { FC } from "react";

interface GameWrapperProps {
  children: React.ReactNode;
  gameState: Game;
}

export const GameWrapper: FC<GameWrapperProps> = ({ children, gameState }) => {
  const router = useRouter();
  const isDev = process.env.NODE_ENV === "development";

  const handleDebugClick = () => {
    if (gameState.code)
      router.push(`/chromecast?debug=true&gameId=${gameState.code}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto max-w-4xl p-4">
        <div className="mb-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Slurkeboksen
          </h1>
          <div className="flex w-full items-center justify-between rounded-xl bg-white p-4 shadow-lg">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-body text-emerald-700">Game Code:</span>
              <span className="font-mono text-lg font-bold text-emerald-900">
                {gameState.code}
              </span>
            </div>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              {isDev && (
                <button
                  onClick={handleDebugClick}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md"
                >
                  Debug Chromecast
                </button>
              )}
              <GameActions gameId={gameState.code} />
            </div>
          </div>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};
