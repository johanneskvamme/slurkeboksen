import { FC } from "react";
import { Game, GameState } from "@/types/game";
import GameInProgress from "../game/[code]/GameInProgress";
import { WaitingForGameStart } from "./WaitingForGameStart";
import { QRCode } from "@/components/QRCode";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Card, CardContent } from "@/components/ui/card";

interface GameViewProps {
  gameData: Game;
  gameState: GameState | null;
}

export const ChromeCastGameView: FC<GameViewProps> = ({
  gameData,
  gameState,
}) => {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="absolute left-0 top-0 h-full w-64 bg-gray-800 p-6">
        <div>
          <h1 className="text-xl font-bold">Game: {gameData.code}</h1>
          <p className="mt-2 text-gray-300">
            Players: {gameData.players.length}
          </p>
          <QRCode
            value={`${origin}/join/${gameData.code}`}
            size={300}
            className="mx-auto mb-4"
          />
        </div>
      </div>

      <div
        className={`flex min-h-screen flex-col ${!gameData.is_started ? "pt-16" : "items-center justify-center"}`}
      >
        <div className="mx-auto w-full max-w-4xl px-6">
          {gameData.is_started ? (
            <GameInProgress gameState={gameData} initialState={gameState} />
          ) : (
            <div className="flex flex-col gap-16">
              <div className="text-center">
                <WaitingForGameStart />
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {gameData.players.map((player) => (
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
