"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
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
    console.log("gameState", gameState.code);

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

  if (currentState?.type === "IDLE") {
    return null;
  }
  return (
    <Roulette
      names={gameState.players.map((player) => player.name)}
      winner={currentState?.selected_player.name}
    />
  );
}
