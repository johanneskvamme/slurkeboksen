"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Game, Player } from "@/types/game";
import { updateGameSettings, startGame, leaveGame } from "@/app/actions/game";
import { uploadPlayerImage } from "@/app/actions/image";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import { CameraCapture } from "@/components/CameraCapture";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Camera } from "lucide-react";

interface GameLobbyProps {
  gameState: Game;
  gameCode: string;
}

export default function GameLobby({ gameState, gameCode }: GameLobbyProps) {
  const [players, setPlayers] = useState<Player[]>(gameState.players);
  const [origin, setOrigin] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game_lobby_${gameCode}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `game_id=eq.${gameCode} AND type=eq.GAME_STARTED`,
        },
        () => {
          router.refresh();
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameCode}`,
        },
        async () => {
          const { data } = await supabase
            .from("player")
            .select("id, name")
            .eq("game_id", gameCode)
            .order("created_at", { ascending: true });

          if (data) {
            console.log({ data });
            setPlayers(data);
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "player",
        },
        async (payload) => {
          const deletedId = payload.old.id as string;
          setPlayers((current) =>
            current.filter((player) => player.id !== deletedId),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameCode, router]);

  const handleTimeChange = (type: "min" | "max", value: number) => {
    const newMinTime = type === "min" ? value : gameState.min_interval;
    const newMaxTime = type === "max" ? value : gameState.max_interval;

    updateGameSettings(gameCode, newMinTime, newMaxTime);
  };

  const handleLeave = async (playerId: string) => {
    await leaveGame(gameCode, playerId);
    router.push("/");
  };

  const handleTakePhoto = (playerId: string) => {
    setShowCamera(playerId);
  };

  const handleCaptureImage = async (base64Image: string) => {
    if (!showCamera) return;

    setUploadingImage(true);
    try {
      // Use the server action to upload the image
      await uploadPlayerImage(gameCode, showCamera, base64Image);
      setShowCamera(null);
      // Force a re-render to show the new image
      router.refresh();
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-center mb-6">
        <div className="text-center">
          {origin && (
            <>
              <QRCodeSVG
                value={`${origin}/join/${gameCode}`}
                size={200}
                className="mx-auto mb-2"
              />
              <p className="text-sm text-muted-foreground">
                Scan to join the game
              </p>
              or{" "}
              <Link target="_blank" href={`/join/${gameCode}`}>
                join the game
              </Link>
            </>
          )}
        </div>
      </div>

      {showCamera ? (
        <div className="my-8">
          <h3 className="text-lg font-medium mb-4">Take a Photo</h3>
          <CameraCapture
            onCapture={handleCaptureImage}
            onCancel={() => setShowCamera(null)}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {players.map((player) => (
            <Card key={player.id}>
              <CardContent className="flex justify-between items-center p-4">
                <div className="flex items-center gap-3">
                  <PlayerAvatar
                    gameId={gameCode}
                    playerId={player.id}
                    playerName={player.name}
                  />
                  <span className="font-medium">{player.name}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTakePhoto(player.id)}
                    disabled={uploadingImage}
                  >
                    <Camera className="w-4 h-4 mr-1" />
                    Photo
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLeave(player.id)}
                  >
                    Leave
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="minTime">Minimum Time (seconds)</Label>
        <Input
          id="minTime"
          type="number"
          value={gameState.min_interval}
          onChange={(e) => handleTimeChange("min", parseInt(e.target.value))}
          min={1}
          max={gameState.max_interval}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="maxTime">Maximum Time (seconds)</Label>
        <Input
          id="maxTime"
          type="number"
          value={gameState.max_interval}
          onChange={(e) => handleTimeChange("max", parseInt(e.target.value))}
          min={gameState.min_interval}
          max={300}
        />
      </div>

      <Button
        onClick={() => startGame(gameCode)}
        disabled={players.length < 2}
        className="w-full"
      >
        Start Game
      </Button>
    </div>
  );
}
