"use client";

import { Button } from "@/components/ui/button";
import { DualRangeSlider } from "@/components/ui/dualSlider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, ArrowRight, Plus, Star } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createGame } from "./actions/game";

export default function HomePage() {
  const router = useRouter();
  const [time, setTime] = useState([1, 30]);
  const [gameCode, setGameCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoinLoading, setIsJoinLoading] = useState(false);
  const [isCreateLoading, setIsCreateLoading] = useState(false);

  const handleCreateGame = async () => {
    setIsCreateLoading(true);
    const code = await createGame(time[0] * 60, time[1] * 60);
    router.push(`/game/${code}`);
    setIsCreateLoading(false);
  };

  const handleJoinGame = () => {
    setIsJoinLoading(true);
    if (!gameCode) {
      setJoinError("Game code is required");
      return;
    }
    router.push(`/join/${gameCode}`);
    setIsJoinLoading(false);
  };

  return (
    <div className="heineken-page-bg min-h-screen-dynamic">
      <div className="container mx-auto p-4">
        <div className="mb-16 flex justify-center pt-8">
          <div className="text-center">
            <Image
              src={"/slurkeboksen_logo_full.png"}
              width={100}
              height={100}
              alt="Slurkeboksen"
              className="mx-auto h-40 w-auto drop-shadow-lg"
              priority
              quality={100}
            />
            <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-white/90 px-4 py-1 text-sm font-semibold text-primary shadow-sm">
              <Star className="size-3.5 fill-accent text-accent" />
              Heineken Edition
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-12  lg:flex-row lg:justify-center">
          <div className="w-80 rounded-xl border border-primary/10 bg-white/95 p-6 shadow-lg backdrop-blur-sm">
            <h2 className="heineken-title mb-6 text-2xl">
              Create a New Game
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="space-y-2">
                  <h4 className="font-body font-medium text-primary/90">
                    Choose time interval (minutes):
                  </h4>
                  <DualRangeSlider
                    label={(value) => <span className="text-primary/90">{value}</span>}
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
                loading={isCreateLoading}
                disabled={isCreateLoading}
                loadingText="Creating..."
                className="mt-6 w-full bg-primary font-semibold text-primary-foreground shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
                size="lg"
              >
                <Plus className="mr-2 size-4" />
                Create Game
              </Button>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="h-[300px] w-[3px] bg-gradient-to-b from-transparent via-primary/40 to-transparent opacity-60" />
          </div>
          <div className="h-px w-[300px] bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-60 lg:hidden" />

          <div className="w-80 rounded-xl border border-primary/10 bg-white/95 p-6 shadow-lg backdrop-blur-sm">
            <h2 className="heineken-title mb-6 text-2xl">
              Join a Game
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="gameCode"
                  className="font-body font-medium text-primary/90"
                >
                  Game Code
                </Label>
                <Input
                  id="gameCode"
                  value={gameCode}
                  onChange={(e) => setGameCode(e.target.value)}
                  placeholder="Enter game code"
                  required
                  className="border-primary/40 bg-white font-body text-primary placeholder:text-primary/70 focus:border-primary focus:ring-primary"
                />
              </div>
              <Button
                onClick={handleJoinGame}
                loading={isJoinLoading}
                disabled={isJoinLoading}
                loadingText="Joining..."
                className="mt-6 w-full bg-primary font-semibold text-primary-foreground shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
                size="lg"
              >
                Continue
                <ArrowRight className="ml-2 size-4" />
              </Button>

              {joinError && (
                <div className="mt-4 flex items-start rounded border-2 border-accent/20 bg-accent/5 px-4 py-3 font-body text-sm text-accent">
                  <AlertCircle className="mr-2 mt-0.5 size-4 shrink-0" />
                  <p>{joinError}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
