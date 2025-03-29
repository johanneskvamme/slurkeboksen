"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createGame } from "./actions/game";
import { AlertCircle, Plus, ArrowRight } from "lucide-react";
import Image from "next/image";
import { DualRangeSlider } from "@/components/ui/dualSlider";

export default function HomePage() {
  const router = useRouter();
  const [time, setTime] = useState([1,30]);
  const [gameCode, setGameCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleCreateGame = async () => {
    setIsLoading(true);
    const code = await createGame(time[0]*60, time[1]*60);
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

      <div className="flex flex-wrap items-start justify-center gap-12">
        {/* Create Game Section */}
        <div className="w-80">
          <h2 className="mb-6 text-2xl font-semibold">Create a New Game</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="space-y-2">
                <h4>Choose time interval (minutes):</h4>
                <DualRangeSlider
                  label={(value) => <span>{value}</span>}
                  value={time}
                  onValueChange={setTime}
                  min={1}
                  max={30}
                  step={1}
                />
              </div>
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
        <div className="hidden h-[300px] w-px bg-border md:block" />
        <div className="h-px w-[300px] bg-border md:hidden" />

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
