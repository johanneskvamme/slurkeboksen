"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useState, useEffect, useMemo } from "react";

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

  // Get first letter of name for fallback
  const initial = playerName?.charAt(0)?.toUpperCase() || "?";

  // Prepare URL with additional parameters for proper caching behavior
  const urlIsDataUrl = imageUrl?.startsWith("data:");
  const processedUrl =
    imageUrl && !urlIsDataUrl ? `${imageUrl}?w=100&q=75` : imageUrl;

  const playerColor = useMemo(() => {
    const colors = [
      "bg-primary",
      "bg-accent",
      "bg-[#0E6E37]",
      "bg-green-800",
      "bg-[#148648]",
      "bg-red-700",
      "bg-lime-700",
      "bg-green-700",
      "bg-rose-700",
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }, []);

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
      <AvatarFallback
        className={`${playerColor} text-white`}
        suppressHydrationWarning
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
