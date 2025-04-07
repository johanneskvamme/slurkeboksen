"use client";

import { startGame } from "@/app/actions/game";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { QRCode } from "@/components/QRCode";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Game, Player } from "@/types/game";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface GameLobbyProps {
  gameState: Game;
  gameCode: string;
}

export default function GameLobby({ gameState, gameCode }: GameLobbyProps) {
  const [players, setPlayers] = useState<Player[]>(gameState.players);
  const [origin, setOrigin] = useState<string | null>(null);
  const router = useRouter();
  const [isStartingGame, setIsStartingGame] = useState(false);

  const handleStartGame = async () => {
    setIsStartingGame(true);
    await startGame(gameCode);
    setIsStartingGame(false);
  };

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
            </CardContent>
          </Card>
        ))}
      </div>
      <Button
        onClick={handleStartGame}
        disabled={players.length < 2 || isStartingGame}
        loading={isStartingGame}
        className="w-full"
      >
        Start Game
      </Button>
    </div>
  );
}
