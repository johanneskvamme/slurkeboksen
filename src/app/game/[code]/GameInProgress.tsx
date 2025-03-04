"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Game, GameState } from "@/types/game";
import { getGameState } from "@/app/actions/game";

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
  const [preDrawTimeout, setPreDrawTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );
  const [drawTimeout, setDrawTimeout] = useState<NodeJS.Timeout | null>(null);

  if (
    gameState.next_draw_timestamp &&
    !preDrawTimeout &&
    !drawTimeout &&
    !currentState
  ) {
    const timeUntilDraw = gameState.next_draw_timestamp - Date.now();

    if (timeUntilDraw > 0) {
      setPreDrawTimeout(
        setTimeout(async () => {
          const state = await getGameState(gameState.code);
          if (state.type === "WAITING_FOR_NEXT_DRAW") {
            setCurrentState(state);
          }
          setPreDrawTimeout(null);
        }, timeUntilDraw - 25000),
      );

      setDrawTimeout(
        setTimeout(async () => {
          const checkForDraw = async (): Promise<void> => {
            const state = await getGameState(gameState.code);
            if (state.type === "DRAW") {
              setCurrentState(state);
              setDrawTimeout(null);
            } else {
              setDrawTimeout(setTimeout(checkForDraw, 1000));
            }
          };
          checkForDraw();
        }, timeUntilDraw),
      );
    }
  }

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
