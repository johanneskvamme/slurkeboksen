import { FC, useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import GameView from "@/components/GameView";
import { createClient } from "@/lib/supabase/client";
import { QRCodeSVG } from "qrcode.react";

interface GameViewProps {
  gameData: Game;
  gameState: GameState | null;
}

export const ChromeCastGameView: FC<GameViewProps> = ({
  gameData,
  gameState,
}) => {
  const [origin, setOrigin] = useState<string | null>(null);
  const [currentGameData, setCurrentGameData] = useState<Game>(gameData);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const supabase = createClient();

    const gameChannel = supabase
      .channel(`game_${gameData.code}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "game",
          filter: `id=eq.${gameData.code}`,
        },
        (payload) => {
          const updatedGame = payload.new as Game;
          setCurrentGameData((prevGameData) => ({
            ...prevGameData,
            ...updatedGame,
          }));
        }
      )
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
          setCurrentGameData((prevGameData) => ({
            ...prevGameData,
            players: prevGameData.players.map((player) =>
              player.id === updatedPlayer.id ? updatedPlayer : player,
            ),
          }));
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
          setCurrentGameData((prevGameData) => ({
            ...prevGameData,
            players: [...prevGameData.players, newPlayer],
          }));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(gameChannel);
    };
  }, [gameData.code]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-amber-50">
      <div className="fixed flex h-full flex-col justify-between p-6">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-bold text-emerald-800">
            Slurkeboksen
          </h1>
          <h2 className="text-xl font-bold text-emerald-800">
            Game: {currentGameData.code}
          </h2>
          <p className="text-emerald-700">Players: {currentGameData.players.length}</p>
        </div>

        <div className="space-y-4">
          {origin && (
            <QRCodeSVG
              value={`${origin}/join/${currentGameData.code}`}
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
          )}
        </div>
      </div>

      <div className="flex min-h-screen w-full items-center justify-center px-8">
        <GameView
          gameData={currentGameData}
          initialState={gameState}
          theme="light"
          isChromecast={true}
        />
      </div>
    </div>
  );
};
