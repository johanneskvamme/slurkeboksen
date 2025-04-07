"use client";

import { GameActions } from "@/components/GameActions";
import { Game } from "@/types/game";
import { useRouter } from "next/navigation";
import { FC } from "react";
import { Button } from "@/components/ui/button"; // Make sure this import path is correct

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
            Drinking Game
          </h1>
          <div className="flex w-full items-center justify-between rounded-xl bg-white p-4 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="font-body text-emerald-700">Game Code:</span>
              <span className="font-mono text-lg font-bold text-emerald-900">
                {gameState.code}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {isDev && (
                <button
                  onClick={handleDebugClick}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md"
                >
                  Debug Chromecast
                </button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/game/${gameState.code}/admin`)}
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                Admin
              </Button>
              <GameActions gameId={gameState.code} />
            </div>
          </div>
        </div>

        <div
          className={
            !gameState.is_started ? "rounded-xl bg-white p-6 shadow-lg" : ""
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
};
