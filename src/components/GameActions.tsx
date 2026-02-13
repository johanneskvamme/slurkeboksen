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

  return (
    <div className={`flex items-center justify-end space-x-3 ${className}`}>
      {player && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/game/${gameId}/player`)}
          className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
        >
          {player.name}
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push(`/game/${gameId}/admin`)}
        className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
      >
        Admin
      </Button>

      <ChromecastButton gameId={gameId} onCastingChange={handleCastingChange} />

      {isCasting && (
        <div className="flex items-center text-sm text-primary/90">
          <span className="mr-1 size-2 animate-pulse rounded-full bg-primary"></span>
          Connected to TV
        </div>
      )}
    </div>
  );
};
