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
          filter: `game_id=eq.${gameState.code} AND type=eq.DRAW`,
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

  return (
    <div className="space-y-6">
      {currentState?.type === "DRAW" ? (
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Selected Player:</h2>
          <div className="text-4xl font-bold">
            {currentState.selected_player.name}
          </div>
        </div>
      ) : (
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">
            Waiting for next draw...
          </h2>
        </div>
      )}

      <Carousel className="w-full max-w-xs mx-auto">
        <CarouselContent>
          {gameState.players.map((player) => (
            <CarouselItem key={player.id} className="basis-full">
              <div className="p-1">
                <Card>
                  <CardContent className="flex aspect-square items-center justify-center p-6">
                    <span className="text-3xl font-semibold">
                      {player.name}
                    </span>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
}
