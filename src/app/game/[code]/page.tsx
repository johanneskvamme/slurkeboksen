import GameComponent from "./GameComponent";
import GameLobby from "./GameLobby";
import { getGame } from "@/app/actions/game";
import { GameWrapper } from "./GameWrapper";
import { cookies } from "next/headers";
import { getPlayer, getPlayerDrinkCount } from "@/app/actions/player";

export default async function GamePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const gameState = await getGame(code);

  const currentUserId = (await cookies()).get("currentUserId")?.value;
  

  const [player, drinkCount] = await Promise.all([
    getPlayer(currentUserId),
    getPlayerDrinkCount(code, currentUserId),
  ]);

  if (!gameState) {
    return <div>Game not found</div>;
  }

  if (!player) {
    return <div>Player not found</div>;
  }

  return (
    <GameWrapper gameState={gameState} player={player} drinkCount={drinkCount}>
      {gameState.is_started ? (
        <GameComponent gameState={gameState} />
      ) : (
        <GameLobby gameCode={code} gameState={gameState} />
      )}
    </GameWrapper>
  );
}
