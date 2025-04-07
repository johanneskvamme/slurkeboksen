import { FC, useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import GameInProgress from "../game/[code]/GameInProgress";
import { WaitingForGameStart } from "./WaitingForGameStart";
import { QRCode } from "@/components/QRCode";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Card, CardContent } from "@/components/ui/card";
import { getGame } from "../actions/game";
import { createClient } from "@/lib/supabase/client";

interface GameViewProps {
  gameData: Game;
  gameState: GameState | null;
}

export const ChromeCastGameView: FC<GameViewProps> = ({
  gameData,
  gameState,
}) => {
  const [currentGame, setCurrentGame] = useState<Game>(gameData);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game_chromecast_${gameData.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `game_id=eq.${gameData.code}`,
        },
        async () => {
          console.log("Event table changed");
          const updatedGame = await getGame(gameData.code);
          setCurrentGame(updatedGame);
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
        async () => {
          console.log("Player table changed");
          const updatedGame = await getGame(gameData.code);
          setCurrentGame(updatedGame);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameData.code]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="absolute left-0 top-0 h-full w-64 bg-gray-800 p-6">
        <div>
          <h1 className="text-xl font-bold">Game: {currentGame.code}</h1>
          <p className="mt-2 text-gray-300">
            Players: {currentGame.players.length}
          </p>
          <QRCode
            value={`${origin}/join/${currentGame.code}`}
            size={300}
            className="mx-auto mb-4"
          />
        </div>
      </div>

      <div
        className={`flex min-h-screen flex-col ${!currentGame.is_started ? "pt-16" : "items-center justify-center"}`}
      >
        <div className="mx-auto w-full max-w-4xl px-6">
          {currentGame.is_started ? (
            <GameInProgress
              gameState={currentGame}
              initialState={gameState}
              theme="dark"
            />
          ) : (
            <div className="flex flex-col gap-16">
              <div className="text-center">
                <WaitingForGameStart />
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {currentGame.players.map((player) => (
                  <Card key={player.id} className="border-gray-700 bg-gray-800">
                    <CardContent className="flex items-center gap-3 p-4">
                      <PlayerAvatar
                        imageUrl={player.image_url}
                        playerName={player.name}
                      />
                      <span className="truncate font-medium text-white">
                        {player.name}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
