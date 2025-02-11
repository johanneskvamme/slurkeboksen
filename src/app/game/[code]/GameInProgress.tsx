"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { GameState } from "@/types/game";
import { createClient } from "@/lib/supabase/client";

interface GameInProgressProps {
  gameState: GameState;
}

export default function GameInProgress({ gameState }: GameInProgressProps) {
  const [countdown, setCountdown] = useState<NodeJS.Timeout | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const loadEvents = useCallback(async () => {
    const supabase = createClient();

    // First get the latest progress event
    const { data: progressData } = await supabase
      .from("event")
      .select("*")
      .eq("game_id", gameState.code)
      .eq("type", "GAME_PROGRESS")
      .order("created_at", { ascending: false })
      .limit(1);

    if (progressData?.[0]) {
      const { data: eventData } = await supabase
        .from("event")
        .select("*")
        .eq("game_id", gameState.code)
        .gt("created_at", progressData[0].created_at)
        .order("created_at", { ascending: true });

      if (eventData) {
        return eventData;
      }
    }
  }, [gameState.code]);

  const runGame = useCallback(async () => {
    await loadEvents();
  }, [loadEvents]);

  const startCountdown = useCallback(() => {
    const countdown = setInterval(() => {
      if (timeLeft === 0) {
        runGame();
        setTimeLeft(null);
        clearInterval(countdown);
      }
      setTimeLeft((prev) => prev! - 1);
    }, 1000);

    setCountdown(countdown);
  }, [runGame, timeLeft]);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game_progress_${gameState.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `game_id=eq.${gameState.code}`,
        },
        async () => {
          // 30% chance to progress
          if (Math.random() < 0.3 && !countdown) {
            startCountdown();
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameState.code, countdown, startCountdown, gameState.players]);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">
          {timeLeft ? "Time left:" : "Waiting for next round..."}
        </h2>
        {timeLeft && (
          <>
            <div className="text-4xl font-bold">{timeLeft}s</div>
          </>
        )}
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
  );
}
