"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { CameraCapture } from "@/components/CameraCapture";
import { usePlayerImageUpload } from "@/hooks/usePlayerImageUpload";
import { Player } from "@/types/game";

interface PlayerProfileProps {
  player: Player;
  gameCode: string;
  drinkCount: number;
}

export function PlayerProfile({
  player,
  gameCode,
  drinkCount,
}: PlayerProfileProps) {
  const [showCamera, setShowCamera] = useState(false);

  const { handleImageUpload, isUploading } = usePlayerImageUpload({
    gameId: gameCode,
    playerId: player.id,
    onSuccess: () => {
      setShowCamera(false);
    },
  });

  const handleTakePhoto = () => {
    setShowCamera(true);
  };

  return (
    <div className="container mx-auto max-w-md p-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <PlayerAvatar
                imageUrl={player.image_url}
                playerName={player.name}
                size="xl"
              />
              <Button
                variant="outline"
                size="sm"
                className="absolute -bottom-2 -right-2 rounded-full p-2"
                onClick={handleTakePhoto}
                disabled={isUploading}
              >
                <Camera className="size-4" />
              </Button>
            </div>
            <h2 className="text-2xl font-bold">{player.name}</h2>
            <div className="text-center">
              <p className="text-lg font-medium">Drinks Taken</p>
              <p className="text-3xl font-bold text-primary">{drinkCount}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {showCamera && (
        <div className="mt-8">
          <h3 className="mb-4 text-lg font-medium">Take a Photo</h3>
          <CameraCapture
            onCapture={handleImageUpload}
            onCancel={() => setShowCamera(false)}
          />
        </div>
      )}
    </div>
  );
}
