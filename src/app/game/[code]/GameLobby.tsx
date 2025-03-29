"use client";

import { leaveGame, startGame, updateGameSettings } from "@/app/actions/game";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { QRCode } from "@/components/QRCode";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { Game, Player } from "@/types/game";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface GameLobbyProps {
  gameState: Game;
  gameCode: string;
  currentUserId: string | null;
}

export default function GameLobby({
  gameState,
  gameCode,
  currentUserId,
}: GameLobbyProps) {
  const [players, setPlayers] = useState<Player[]>(gameState.players);
  const [origin, setOrigin] = useState<string | null>(null);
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
            .select("id, name, image_url")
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
    if (currentUserId === playerId) {
      router.push("/");
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-6 flex justify-center">
        <div className="text-center">
          {origin && (
            <>
              <QRCode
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {players.map((player) => (
          <Card key={player.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex min-w-0 items-center gap-3">
                <PlayerAvatar
                  imageUrl={player.image_url}
                  playerName={player.name}
                />
                <span className="truncate font-medium">{player.name}</span>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLeave(player.id)}
                >
                  {currentUserId === player.id ? "Leave" : "Kick"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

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
