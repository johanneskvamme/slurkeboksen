"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createGame, joinGame } from "./actions/game";

export default function HomePage() {
  const router = useRouter();
  const [minTime, setMinTime] = useState(5);
  const [maxTime, setMaxTime] = useState(30);
  const [playerName, setPlayerName] = useState("");
  const [gameCode, setGameCode] = useState("");

  const handleCreateGame = async () => {
    const code = await createGame(minTime, maxTime);
    router.push(`/game/${code}`);
  };

  const handleJoinGame = async () => {
    const joined = await joinGame(gameCode, playerName);
    if (joined) {
      router.push(`/game/${gameCode}`);
    } else {
      alert("Failed to join game. Please check the game code and try again.");
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-3xl font-bold mb-6 text-center">Drinking Game</h1>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-2">Create a New Game</h2>
          <div className="space-y-2">
            <Label htmlFor="minTime">Minimum Time (seconds)</Label>
            <Input
              id="minTime"
              type="number"
              value={minTime}
              onChange={(e) => setMinTime(Number(e.target.value))}
              min={1}
            />
          </div>
          <div className="space-y-2 mt-2">
            <Label htmlFor="maxTime">Maximum Time (seconds)</Label>
            <Input
              id="maxTime"
              type="number"
              value={maxTime}
              onChange={(e) => setMaxTime(Number(e.target.value))}
              min={minTime}
            />
          </div>
          <Button onClick={handleCreateGame} className="w-full mt-4">
            Create Game
          </Button>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">Join a Game</h2>
          <div className="space-y-2">
            <Label htmlFor="playerName">Your Name</Label>
            <Input
              id="playerName"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>
          <div className="space-y-2 mt-2">
            <Label htmlFor="gameCode">Game Code</Label>
            <Input
              id="gameCode"
              value={gameCode}
              onChange={(e) => setGameCode(e.target.value)}
              placeholder="Enter game code"
            />
          </div>
          <Button onClick={handleJoinGame} className="w-full mt-4">
            Join Game
          </Button>
        </div>
      </div>
    </div>
  );
}
