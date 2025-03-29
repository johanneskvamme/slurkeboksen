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
    <div className="container mx-auto max-w-2xl p-4">
      <h1 className="mb-2 text-center text-3xl font-bold">Drinking Game</h1>
      <div className="mb-6 flex items-center justify-between">
        <div>
          Game Code:{" "}
          <span className="font-mono font-bold">{gameState.code}</span>
        </div>
        <div className="flex items-center gap-2">
          {isDev && (
            <button
              onClick={handleDebugClick}
              className="rounded bg-blue-500 px-3 py-1 text-sm font-medium text-white transition-colors hover:bg-blue-600"
            >
              Debug Chromecast carousel locally
            </button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/game/${gameState.code}/admin`)}
          >
            Admin
          </Button>
          <GameActions gameId={gameState.code} />
        </div>
      </div>

      {children}
    </div>
  );
};
