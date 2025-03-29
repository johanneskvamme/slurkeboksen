"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createGame, joinGame } from "./actions/game";
import { AlertCircle } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

export default function HomePage() {
  const router = useRouter();
  const [minTime, setMinTime] = useState(5);
  const [maxTime, setMaxTime] = useState(30);
  const [playerName, setPlayerName] = useState("");
  const [gameCode, setGameCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [joinAttempted, setJoinAttempted] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [, setCurrentUserId] = useLocalStorage<string | null>(
    "currentUserId",
    null,
  );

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

    try {
      const playerId = await joinGame(gameCode, playerName);
      setCurrentUserId(`${playerId}-${gameCode}`);
      router.push(`/game/${gameCode}`);
    } catch (error) {
      console.error("Error joining game:", error);
      setJoinError(
        "Failed to join game. Please check the game code and try again.",
      );
    }
  };

  return (
    <div className="container mx-auto max-w-md p-4">
      <h1 className="mb-6 text-center text-3xl font-bold">Drinking Game</h1>

      <div className="space-y-6">
        <div>
          <h2 className="mb-2 text-xl font-semibold">Create a New Game</h2>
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
          <div className="mt-2 space-y-2">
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
            className="mt-4 w-full"
          >
            Create Game
          </Button>
        </div>

        <div>
          <h2 className="mb-2 text-xl font-semibold">Join a Game</h2>
          <div className="space-y-2">
            <Label htmlFor="playerName">Your Name</Label>
            <Input
              id="playerName"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              required
              maxLength={100}
              className={
                joinAttempted && !playerName
                  ? "border-red-300 focus:border-red-500"
                  : ""
              }
            />
            {joinAttempted && !playerName && (
              <p className="mt-1 text-sm text-red-500">Name is required</p>
            )}
          </div>
          <div className="mt-2 space-y-2">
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
              <p className="mt-1 text-sm text-red-500">Game code is required</p>
            )}
          </div>
          <Button
            onClick={handleJoinGame}
            className="mt-4 w-full"
            disabled={joinAttempted && (!playerName || !gameCode)}
          >
            Join Game
          </Button>

          {joinError && (
            <div className="mt-4 flex items-start rounded border border-red-200 bg-red-50 px-4 py-3 text-red-700">
              <AlertCircle className="mr-2 mt-0.5 size-5 shrink-0" />
              <p>{joinError}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
