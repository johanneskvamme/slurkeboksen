"use client";

import { GameActions } from "@/components/GameActions";
import { Game, Player } from "@/types/game";
import Image from "next/image";
import { FC, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";
import { getPlayerDrinkCount } from "@/app/actions/player";


interface GameWrapperProps {
  children: React.ReactNode;
  gameState: Game;
  player: Player | null;
  drinkCount: number;
}

export const GameWrapper: FC<GameWrapperProps> = ({
  children,
  gameState,
  player,
  drinkCount: initialDrinkCount,
}) => {
  const [drinkCount, setDrinkCount] = useState(initialDrinkCount);

  useEffect(() => {
    if (!player) return;

    const supabase = createClient();

    const channel = supabase
      .channel(`drink_count_${player.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `player_id=eq.${player.id}`,
        },
        async () => {
          const drinkCount = await getPlayerDrinkCount(gameState.code, player.id);
          setDrinkCount(drinkCount);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameState.code, player]);

  return (
    <div className="heineken-page-bg min-h-screen-dynamic">
      <div className="container mx-auto max-w-4xl p-4">
        <div className="mb-8 flex flex-col items-center">
          <div className="relative mb-4 flex w-full justify-center">
            <h1 className="heineken-title text-4xl">
              Slurkeboksen
            </h1>
          </div>
          {player && (
            <div className="mb-4 flex justify-center">
              <div className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 shadow-sm">
                <Image
                  src={"/slurpcoin.png"}
                  width={5}
                  height={5}
                  alt="Slurpcoin"
                  className="h-6 w-auto drop-shadow-lg"
                  priority
                  quality={5}
                />
                <span className="font-mono font-bold text-secondary-foreground">
                  {drinkCount} Slurpcoin
                </span>
              </div>
            </div>
          )}
          <div className="flex w-full items-center justify-between rounded-xl border border-primary/10 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-body text-primary/90">Game Code:</span>
              <span className="font-mono text-lg font-bold text-primary">
                {gameState.code}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <GameActions gameId={gameState.code} player={player} />
            </div>
          </div>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};
