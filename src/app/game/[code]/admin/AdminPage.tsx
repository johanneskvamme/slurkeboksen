"use client";

import { leaveGame, updateGameSettings } from "@/app/actions/game"; // removed startGame
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { Game, Player } from "@/types/game";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AdminPageProps {
  gameState: Game;
}

export default function AdminPage({ gameState }: AdminPageProps) {
  const [players, setPlayers] = useState<Player[]>(gameState.players);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game_admin_${gameState.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameState.code}`,
        },
        async () => {
          const { data } = await supabase
            .from("player")
            .select("id, name, image_url")
            .eq("game_id", gameState.code)
            .order("created_at", { ascending: true });

          if (data) {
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
  }, [gameState.code]);

  const handleTimeChange = (type: "min" | "max", value: number) => {
    const newMinTime = type === "min" ? value : gameState.min_interval;
    const newMaxTime = type === "max" ? value : gameState.max_interval;

    updateGameSettings(gameState.code, newMinTime, newMaxTime);
  };

  const handleKick = async (playerId: string) => {
    await leaveGame(gameState.code, playerId);
  };

  const handleBack = () => {
    router.push(`/game/${gameState.code}`);
  };

  return (
    <div className="container mx-auto max-w-2xl space-y-6">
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
                  onClick={() => handleKick(player.id)}
                >
                  Kick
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
          className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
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
          className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
        />
      </div>

      <Button variant="outline" className="w-full" onClick={handleBack}>
        Back to {gameState.is_started ? "game" : "lobby"}
      </Button>
    </div>
  );
}
