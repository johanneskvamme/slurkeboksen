"use client";

import { Button } from "@/components/ui/button";
import { DualRangeSlider } from "@/components/ui/dualSlider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, ArrowRight, Plus } from "lucide-react";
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
    <div className="min-h-screen-dynamic bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto p-4">
        <div className="mb-16 flex justify-center pt-8">
          <Image
            src={"/slurkeboksen_logo_full.png"}
            width={100}
            height={100}
            alt="Slurkeboksen"
            className="h-40 w-auto drop-shadow-lg"
            priority
            quality={100}
          />
        </div>

        <div className="flex flex-col items-center gap-12  lg:flex-row lg:justify-center">
          <div className="w-80 rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-6 font-display text-2xl font-bold text-emerald-800">
              Create a New Game
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="space-y-2">
                  <h4 className="font-body font-medium text-emerald-700">
                    Choose time interval (minutes):
                  </h4>
                  <DualRangeSlider
                    label={(value) => (
                      <span className="text-emerald-700">{value}</span>
                    )}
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
                className="mt-6 w-full bg-emerald-600 font-semibold shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg"
                size="lg"
              >
                <Plus className="mr-2 size-4" />
                Create Game
              </Button>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="h-[300px] w-[3px] bg-gradient-to-b from-transparent via-[#8B4513] to-transparent opacity-40" />
          </div>
          <div className="h-px w-[300px] bg-gradient-to-r from-transparent via-[#8B4513] to-transparent opacity-40 lg:hidden" />

          <div className="w-80 rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-6 font-display text-2xl font-bold text-emerald-800">
              Join a Game
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="gameCode"
                  className="font-body font-medium text-emerald-700"
                >
                  Game Code
                </Label>
                <Input
                  id="gameCode"
                  value={gameCode}
                  onChange={(e) => setGameCode(e.target.value)}
                  placeholder="Enter game code"
                  required
                  className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
                />
              </div>
              <Button
                onClick={handleJoinGame}
                loading={isJoinLoading}
                disabled={isJoinLoading}
                loadingText="Joining..."
                className="mt-6 w-full bg-emerald-600 font-semibold shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg"
                size="lg"
              >
                Continue
                <ArrowRight className="ml-2 size-4" />
              </Button>

              {joinError && (
                <div className="mt-4 flex items-start rounded border-2 border-red-200 bg-red-50/50 px-4 py-3 font-body text-sm text-red-700">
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
