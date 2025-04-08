"use client";

import { useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import { createClient } from "@/lib/supabase/client";
import { getGameState } from "../../actions/game";
import Roulette from "@/components/Roulette";
import RandomLoadingMessage from "@/components/RandomLoadingMessage";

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
  const [currentState, setCurrentState] = useState<GameState | null>(
    initialState,
  );

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game_in_progress_${gameState.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `game_id=eq.${gameState.code}`,
        },
        async () => {
          const newGameState = await getGameState(gameState.code);
          setCurrentState(newGameState);
          console.log("newGameState", newGameState);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameState.code]);

  console.log({ currentState, initialState });
  if (!currentState) {
    return null;
  } else if (
    currentState?.type === "IDLE" ||
    currentState?.type === "WAITING_FOR_NEXT_DRAW"
  ) {
    return <RandomLoadingMessage />;
  }

  return (
    <Roulette
      key={currentState?.selected_player.id}
      names={gameState.players}
      winner={currentState?.selected_player}
      theme={theme}
    />
  );
}
