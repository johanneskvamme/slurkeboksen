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
        <div className="text-sm text-green-500 flex items-center">
          <span className="h-2 w-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
          Connected to TV
        </div>
      )}
    </div>
  );
};
