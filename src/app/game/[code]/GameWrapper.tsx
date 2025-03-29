"use client";

import { FC } from "react";
import { Game } from "@/types/game";
import { GameActions } from "@/components/GameActions";

interface GameWrapperProps {
  children: React.ReactNode;
  gameState: Game;
}

export const GameWrapper: FC<GameWrapperProps> = ({ children, gameState }) => {
  return (
    <div className="container mx-auto max-w-2xl p-4">
      <h1 className="mb-2 text-center text-3xl font-bold">Drinking Game</h1>
      <div className="mb-6 flex items-center justify-between">
        <div>
          Game Code:{" "}
          <span className="font-mono font-bold">{gameState.code}</span>
        </div>
        <GameActions gameId={gameState.code} />
      </div>

      {children}
    </div>
  );
};
