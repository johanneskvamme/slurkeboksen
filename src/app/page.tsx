"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createGame } from "./actions/game";
import { AlertCircle, Plus, ArrowRight } from "lucide-react";
import Image from "next/image";

export default function HomePage() {
  const router = useRouter();
  const [minTime, setMinTime] = useState(5);
  const [maxTime, setMaxTime] = useState(30);
  const [gameCode, setGameCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleCreateGame = async () => {
    setIsLoading(true);
    const code = await createGame(minTime, maxTime);
    router.push(`/game/${code}`);
    setIsLoading(false);
  };

  const handleJoinGame = () => {
    if (!gameCode) {
      setJoinError("Game code is required");
      return;
    }
    router.push(`/join/${gameCode}`);
  };

  return (
    <div className="container mx-auto min-h-screen p-4">
      <div className="mb-16 flex justify-center">
        <Image
          src={"/slurkeboksen_logo.png"}
          width={100}
          height={100}
          alt="Slurkeboksen"
          className="h-40 w-auto" // Increased from h-24 to h-40
          priority
          quality={100} // Ensures highest quality
        />
      </div>

      <div className="flex items-start justify-center gap-12">
        {/* Create Game Section */}
        <div className="w-80">
          <h2 className="mb-6 text-2xl font-semibold">Create a New Game</h2>
          <div className="space-y-4">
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
            <div className="space-y-2">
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
              className="mt-6 w-full"
              size="lg"
            >
              <Plus className="mr-2 size-4" />
              Create Game
            </Button>
          </div>
        </div>

        {/* Vertical Line */}
        <div className="h-[300px] w-px bg-border" />

        {/* Join Game Section */}
        <div className="w-80">
          <h2 className="mb-6 text-2xl font-semibold">Join a Game</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gameCode">Game Code</Label>
              <Input
                id="gameCode"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value)}
                placeholder="Enter game code"
                required
              />
            </div>
            <Button onClick={handleJoinGame} className="mt-6 w-full" size="lg">
              Continue
              <ArrowRight className="ml-2 size-4" />
            </Button>

            {joinError && (
              <div className="mt-4 flex items-start rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="mr-2 mt-0.5 size-4 shrink-0" />
                <p>{joinError}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
