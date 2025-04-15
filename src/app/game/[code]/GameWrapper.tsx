"use client";

import { GameActions } from "@/components/GameActions";
import { Game, Player } from "@/types/game";
import { useRouter } from "next/navigation";
import { FC } from "react";
import Image from "next/image";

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
  drinkCount,
}) => {
  const router = useRouter();
  const isDev = process.env.NODE_ENV === "development";

  const handleDebugClick = () => {
    if (gameState.code)
      router.push(`/chromecast?debug=true&gameId=${gameState.code}`);
  };

  return (
    <div className="min-h-screen-mobile bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto max-w-4xl p-4">
        <div className="mb-8 flex flex-col items-center">
          <div className="relative mb-4 flex w-full justify-center">
            <h1 className="font-display text-4xl font-bold text-emerald-800">
              Slurkeboksen
            </h1>
            <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center">
              {player && (
                <div className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 shadow-sm">
                  <Image
                    src={"/slurpcoin.png"}
                    width={5}
                    height={5}
                    alt="Slurpcoin"
                    className="h-6 w-auto drop-shadow-lg"
                    priority
                    quality={5}
                  />
                  <span className="font-mono font-bold text-amber-900">
                    {drinkCount} Slurpcoin
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex w-full items-center justify-between rounded-xl bg-white p-4 shadow-lg">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-body text-emerald-700">Game Code:</span>
              <span className="font-mono text-lg font-bold text-emerald-900">
                {gameState.code}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {isDev && (
                <button
                  onClick={handleDebugClick}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md"
                >
                  Debug Chromecast
                </button>
              )}
              <GameActions gameId={gameState.code} player={player} />
            </div>
          </div>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};
