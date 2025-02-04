"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { GameState } from "@/types/game";
import { updateGameSettings, startGame } from "@/app/actions/game";

interface GameLobbyProps {
  gameState: GameState;
  gameCode: string;
}

export default function GameLobby({ gameState, gameCode }: GameLobbyProps) {
  const handleTimeChange = (type: "min" | "max", value: number) => {
    const newMinTime = type === "min" ? value : gameState.min_interval;
    const newMaxTime = type === "max" ? value : gameState.max_interval;

    updateGameSettings(gameCode, newMinTime, newMaxTime);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {gameState.players.map((player: string) => (
          <Card key={player}>
            <CardContent className="flex justify-center items-center p-4">
              <span>{player}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="minTime">Minimum Time (seconds)</Label>
        <Input
          id="minTime"
          type="number"
          value={gameState.min_interval}
          onChange={(e) => handleTimeChange("min", parseInt(e.target.value))}
          min={1}
          max={gameState.max_interval}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="maxTime">Maximum Time (seconds)</Label>
        <Input
          id="maxTime"
          type="number"
          value={gameState.max_interval}
          onChange={(e) => handleTimeChange("max", parseInt(e.target.value))}
          min={gameState.min_interval}
          max={300}
        />
      </div>

      <Button
        onClick={() => startGame(gameCode)}
        disabled={gameState.players.length < 2}
        className="w-full"
      >
        Start Game
      </Button>
    </div>
  );
}
