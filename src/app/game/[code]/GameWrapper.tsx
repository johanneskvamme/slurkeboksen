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
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-2 text-center">Drinking Game</h1>

      <div className="flex justify-between items-center mb-6">
        <div className="text-md">
          Game Code:{" "}
          <span className="font-mono font-bold">{gameState.code}</span>
        </div>
        <GameActions gameId={gameState.code} />
      </div>

      {children}
    </div>
  );
};
