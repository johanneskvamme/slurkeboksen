"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Beer } from "lucide-react";
import { startGame, updateGameSettings } from "@/app/actions/game";
import GameLobby from "./GameLobby";
import { GameState } from "@/types/game";

interface GameComponentProps {
  initialGameState: GameState;
}

export default function GameComponent({
  initialGameState,
}: GameComponentProps) {
  const router = useRouter();
  const [gameState, setGameState] = useState(initialGameState);
  const [isSpinning, setIsSpinning] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleStartGame = async () => {
    if (gameState.players.length >= 2) {
      await startGame(gameState.code);
      router.refresh();
    }
  };

  const handleSettingsChange = async (minTime: number, maxTime: number) => {
    await updateGameSettings(gameState.code, minTime, maxTime);
    setGameState({ ...gameState, min_time: minTime, max_time: maxTime });
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Drinking Game</h1>
      <div className="text-center mb-4">Game Code: {gameState.code}</div>

      {!gameState.is_started ? (
        <GameLobby gameState={gameState} gameCode={gameState.code} />
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-2">Next draw in:</h2>
            <div className="text-4xl font-bold">
              {gameState.time_until_next_draw}s
            </div>
          </div>

          <Carousel className="w-full max-w-xs mx-auto">
            <CarouselContent ref={carouselRef}>
              {gameState.players.map((player: string) => (
                <CarouselItem key={player} className="basis-full">
                  <div className="p-1">
                    <Card>
                      <CardContent className="flex aspect-square items-center justify-center p-6">
                        <span className="text-3xl font-semibold">{player}</span>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {gameState.selectedPlayer && !isSpinning && (
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">
                It&apos;s time to drink!
              </h2>
              <p className="text-xl">
                <Beer className="inline-block mr-2" />
                {gameState.selectedPlayer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
