"use client";

import { useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import { createClient } from "@/lib/supabase/client";
import { getGameState } from "../../actions/game";
import Roulette from "@/components/Roulette";

interface GameInProgressProps {
  gameState: Game;
  initialState: GameState | null;
}

export default function GameInProgress({
  gameState,
  initialState,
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

  if (
    !currentState ||
    currentState?.type === "IDLE" ||
    currentState?.type === "WAITING_FOR_NEXT_DRAW"
  ) {
    return null;
  }
  return (
    <Roulette
      names={gameState.players.map((player) => player.name)}
      winner={currentState?.selected_player.name}
      randomNumber1={Math.random()}
      randomNumber2={Math.floor(Math.random() * 10) + 1}
      randomNumber3={Math.floor(Math.random() * 10)}
      randomNumber4={Math.floor(Math.random() * 10)}
      animationSeconds={Math.floor(Math.random() * 10) + 10}
    />
  );
}
