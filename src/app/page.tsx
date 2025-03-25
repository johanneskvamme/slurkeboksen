"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createGame, joinGame } from "./actions/game";
import { AlertCircle } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [minTime, setMinTime] = useState(5);
  const [maxTime, setMaxTime] = useState(30);
  const [playerName, setPlayerName] = useState("");
  const [gameCode, setGameCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [joinAttempted, setJoinAttempted] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleCreateGame = async () => {
    setIsLoading(true);
    const code = await createGame(minTime, maxTime);
    router.push(`/game/${code}`);
    setIsLoading(false);
  };

  const handleJoinGame = async () => {
    setJoinAttempted(true);
    setJoinError(null);

    if (!gameCode || !playerName) {
      return;
    }

    const joined = await joinGame(gameCode, playerName).catch((error) => {
      console.error("Error joining game:", error);
      return false;
    });
    if (joined) {
      router.push(`/game/${gameCode}`);
    } else {
      setJoinError(
        "Failed to join game. Please check the game code and try again.",
      );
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
          <Button
            onClick={handleCreateGame}
            loading={isLoading}
            loadingText="Creating..."
            className="w-full mt-4"
          >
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
              required
              className={
                joinAttempted && !playerName
                  ? "border-red-300 focus:border-red-500"
                  : ""
              }
            />
            {joinAttempted && !playerName && (
              <p className="text-red-500 text-sm mt-1">Name is required</p>
            )}
          </div>
          <div className="space-y-2 mt-2">
            <Label htmlFor="gameCode">Game Code</Label>
            <Input
              id="gameCode"
              value={gameCode}
              onChange={(e) => setGameCode(e.target.value)}
              placeholder="Enter game code"
              required
              className={
                joinAttempted && !gameCode
                  ? "border-red-300 focus:border-red-500"
                  : ""
              }
            />
            {joinAttempted && !gameCode && (
              <p className="text-red-500 text-sm mt-1">Game code is required</p>
            )}
          </div>
          <Button
            onClick={handleJoinGame}
            className="w-full mt-4"
            disabled={joinAttempted && (!playerName || !gameCode)}
          >
            Join Game
          </Button>

          {joinError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mt-4 flex items-start">
              <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{joinError}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
