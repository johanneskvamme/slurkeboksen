import { useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import { createClient } from "@/lib/supabase/client";
import { getGameState } from "@/app/actions/game";
import Roulette from "@/components/Roulette";
import RandomLoadingMessage from "@/components/RandomLoadingMessage";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Card, CardContent } from "@/components/ui/card";
import { QRCodeSVG } from "qrcode.react";
import { WaitingForGameStart } from "@/app/chromecast/WaitingForGameStart";

interface GameViewProps {
  gameData: Game;
  initialState: GameState | null;
  theme?: "light" | "dark";
  isChromecast?: boolean;
}

export default function GameView({
  gameData,
  initialState,
  theme = "light",
  isChromecast = false,
}: GameViewProps) {
  const [currentState, setCurrentState] = useState<GameState | null>(
    initialState,
  );
  const [localPlayers, setLocalPlayers] = useState(gameData.players);
  const [origin, setOrigin] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const supabase = createClient();

    const gameChannel = supabase
      .channel(`game_in_progress_${gameData.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `game_id=eq.${gameData.code}`,
        },
        async () => {
          const newGameState = await getGameState(gameData.code);
          setCurrentState(newGameState);
        },
      )
      .subscribe();

    const playerChannel = supabase
      .channel(`game_players_${gameData.code}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameData.code}`,
        },
        (payload) => {
          const updatedPlayer = payload.new as Game["players"][0];
          setLocalPlayers((prevPlayers) =>
            prevPlayers.map((p) =>
              p.id === updatedPlayer.id ? updatedPlayer : p,
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameData.code}`,
        },
        (payload) => {
          const newPlayer = payload.new as Game["players"][0];
          setLocalPlayers((prevPlayers) => [...prevPlayers, newPlayer]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(gameChannel);
      supabase.removeChannel(playerChannel);
    };
  }, [gameData.code]);

  if (!currentState) {
    return null;
  }

  if (!gameData.is_started) {
    return (
      <div className="heineken-page-bg min-h-screen-dynamic">
        <div className="container mx-auto p-4">
          <div className="space-y-6">
            {!isChromecast && origin && (
              <div className="mb-6 flex justify-center">
                <div className="mx-auto mb-2 text-center">
                  <QRCodeSVG
                    value={`${origin}/join/${gameData.code}`}
                    className="mx-auto mb-2 rounded-xl bg-white p-4 shadow-lg ring-2 ring-primary/20"
                    bgColor="#FFFFFF"
                    fgColor="#005B2E"
                    size={200}
                  />
                  <p className="text-sm text-primary/90">
                    Scan to join the game
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {localPlayers.map((player) => (
                <Card
                  key={player.id}
                  className="rounded-xl border-primary/10 bg-white/95 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <PlayerAvatar
                        imageUrl={player.image_url}
                        playerName={player.name}
                      />
                      <span className="truncate font-medium text-primary">
                        {player.name}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {!isChromecast && (
              <div className="text-center">
                <WaitingForGameStart />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (
    currentState?.type === "IDLE" ||
    currentState?.type === "WAITING_FOR_NEXT_DRAW"
  ) {
    return <RandomLoadingMessage />;
  }

  return (
    <div className="flex items-center justify-center">
      <Roulette
        key={currentState?.selected_drawable.id}
        names={currentState?.possible_drawables}
        winner={currentState?.selected_drawable}
        theme={theme}
        powerUps={currentState?.type === "DRAW" ? currentState.power_ups : []}
      />
    </div>
  );
}
