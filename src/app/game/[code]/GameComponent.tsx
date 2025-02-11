"use server";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import GameLobby from "./GameLobby";
import { GameState } from "@/types/game";

interface GameComponentProps {
  gameState: GameState;
}

export default async function GameComponent({ gameState }: GameComponentProps) {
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
      )}
    </div>
  );
}
