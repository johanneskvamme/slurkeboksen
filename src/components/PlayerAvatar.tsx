"use client";

import { useState, useEffect } from "react";
import { getPlayerImageUrl } from "@/app/actions/image";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface PlayerAvatarProps {
  gameId: string;
  playerId: string;
  playerName: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PlayerAvatar({
  gameId,
  playerId,
  playerName,
  size = "md",
  className = "",
}: PlayerAvatarProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Size mappings
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-base",
  };

  // Get background color based on player ID
  const getBackgroundColor = () => {
    const colors = [
      "bg-red-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-teal-500",
      "bg-orange-500",
    ];

    // Use player ID to select a consistent color
    const colorIndex =
      playerId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
      colors.length;

    return colors[colorIndex];
  };

  useEffect(() => {
    getPlayerImageUrl(gameId, playerId).then((url) => setImageUrl(url));
  }, [gameId, playerId]);

  // Get first letter of name for fallback
  const initial = playerName?.charAt(0)?.toUpperCase() || "?";

  return (
    <Avatar className={`${sizeClasses[size]} ${className}`} title={playerName}>
      <AvatarImage src={imageUrl || ""} alt={playerName} />
      <AvatarFallback className={`${getBackgroundColor()} text-white`}>
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
