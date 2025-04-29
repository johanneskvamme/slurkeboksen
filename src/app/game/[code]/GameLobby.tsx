"use client";

import { startGame } from "@/app/actions/game";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Game, Player } from "@/types/game";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

interface GameLobbyProps {
  gameState: Game;
  gameCode: string;
  currentUserId?: string;
}

export default function GameLobby({ gameState, gameCode, currentUserId }: GameLobbyProps) {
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
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameCode}`,
        },
        (payload) => {
          const updatedPlayer = payload.new as Player;
          console.log({ updatedPlayer });
          setPlayers((prevPlayers) =>
            prevPlayers.map((p) =>
              p.id === updatedPlayer.id ? updatedPlayer : p,
            ),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameCode, router]);

  return (
    <div className="min-h-screen-dynamic bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto p-4">
        <div className="space-y-6">
          <div className="mb-6 flex justify-center">
            <div className="text-center">
              {origin && (
                <>
                  <QRCodeSVG
                    value={`${origin}/join/${gameCode}`}
                    className="mx-auto mb-2 rounded-xl bg-emerald-700 p-4 shadow-lg"
                    bgColor="#047857"
                    fgColor="#ffffff"
                    size={200}
                    imageSettings={
                      {
                        src: "/aslak.jpeg",
                        height: 64,
                        width: 64,
                        excavate: false
                      }}
                  />
                  <p className="text-sm text-emerald-700">
                    Scan to join the game
                  </p>
                  {!currentUserId && <>
                    <span>or{" "}</span>
                    <Link
                      href={`/join/${gameCode}`}
                      className="text-emerald-600 hover:text-emerald-700 hover:underline"
                    >
                      join the game
                    </Link>
                  </>}
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {players.map((player) => (
              <Card
                key={player.id}
                className="rounded-xl bg-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <PlayerAvatar
                      imageUrl={player.image_url}
                      playerName={player.name}
                    />
                    <span className="truncate font-medium text-emerald-900">
                      {player.name}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Button
            onClick={handleStartGame}
            disabled={players.length < 2 || isStartingGame}
            loading={isStartingGame}
            className="w-full bg-emerald-800 font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-lg disabled:bg-emerald-100 disabled:text-emerald-700 disabled:hover:translate-y-0 disabled:hover:shadow-md"
            size="lg"
          >
            Start Game
          </Button>
        </div>
      </div>
    </div>
  );
}
