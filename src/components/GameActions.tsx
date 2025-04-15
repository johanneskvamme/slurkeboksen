"use client";

import { FC, useState } from "react";
import { ChromecastButton } from "./ChromecastButton";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { Player } from "@/types/game";

interface GameActionsProps {
  gameId: string;
  player: Player | null;
  className?: string;
}

export const GameActions: FC<GameActionsProps> = ({
  gameId,
  player,
  className = "",
}) => {
  const router = useRouter();

  const [isCasting, setIsCasting] = useState(false);

  const handleCastingChange = (casting: boolean) => {
    setIsCasting(casting);
  };

  if (!player) {
    return null;
  }

  return (
    <div className={`flex items-center justify-end space-x-3 ${className}`}>
      {player && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/game/${gameId}/player`)}
        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
      >
          {player.name}
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push(`/game/${gameId}/admin`)}
        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
      >
        Admin
      </Button>

      <ChromecastButton gameId={gameId} onCastingChange={handleCastingChange} />

      {isCasting && (
        <div className="flex items-center text-sm text-emerald-600">
          <span className="mr-1 size-2 animate-pulse rounded-full bg-emerald-500"></span>
          Connected to TV
        </div>
      )}
    </div>
  );
};
