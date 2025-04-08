"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useState, useEffect } from "react";

interface PlayerAvatarProps {
  imageUrl: string | null;
  playerName: string;
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  className?: string;
}

export function PlayerAvatar({
  imageUrl,
  playerName,
  size = "md",
  className = "",
}: PlayerAvatarProps) {
  // Generate a random key when imageUrl changes to force re-render
  const [imageKey, setImageKey] = useState<string>("");

  useEffect(() => {
    if (imageUrl) {
      // Set a new key when the image URL changes to force the component to reload
      setImageKey(`img-${Date.now()}`);
    }
  }, [imageUrl]);

  // Size mappings
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-base",
    xl: "h-20 w-20 text-lg",
    xxl: "h-24 w-24 text-xl",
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

    // Use player name to select a consistent color
    const colorIndex =
      playerName.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
      colors.length;

    return colors[colorIndex];
  };

  // Get first letter of name for fallback
  const initial = playerName?.charAt(0)?.toUpperCase() || "?";

  // Prepare URL with additional parameters for proper caching behavior
  const urlIsDataUrl = imageUrl?.startsWith("data:");
  const processedUrl =
    imageUrl && !urlIsDataUrl ? `${imageUrl}?w=100&q=75` : imageUrl;

  return (
    <Avatar className={`${sizeClasses[size]} ${className}`} title={playerName}>
      {imageUrl && (
        <AvatarImage
          key={imageKey}
          src={processedUrl ?? ""}
          alt={playerName}
          className="object-cover"
          width={100}
          height={100}
        />
      )}
      <AvatarFallback className={`${getBackgroundColor()} text-white`}>
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
