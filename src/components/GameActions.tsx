"use client";

import { FC, useState } from "react";
import { ChromecastButton } from "./ChromecastButton";

interface GameActionsProps {
  gameId: string;
  className?: string;
}

export const GameActions: FC<GameActionsProps> = ({
  gameId,
  className = "",
}) => {
  const [isCasting, setIsCasting] = useState(false);

  const handleCastingChange = (casting: boolean) => {
    setIsCasting(casting);
  };

  return (
    <div className={`flex items-center justify-end space-x-3 ${className}`}>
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
