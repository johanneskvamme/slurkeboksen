"use client";

import { Game, GameState } from "@/types/game";
import GameView from "@/components/GameView";

interface GameInProgressProps {
  gameState: Game;
  initialState: GameState | null;
  theme?: "light" | "dark";
}

export default function GameInProgress({
  gameState,
  initialState,
  theme = "light",
}: GameInProgressProps) {
  return (
    <GameView
      gameState={gameState}
      initialState={initialState}
      theme={theme}
      isChromecast={false}
    />
  );
}
