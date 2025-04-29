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

  const currentUserId = (await cookies()).get(`currentUserId-${code}`)?.value;

  const [player, drinkCount] = currentUserId
    ? await Promise.all([
      getPlayer(currentUserId),
      getPlayerDrinkCount(code, currentUserId),
    ])
    : [null, 0];

  if (!gameState) {
    return <div>Game not found</div>;
  }

  return (
    <GameWrapper gameState={gameState} player={player} drinkCount={drinkCount}>
      {gameState.is_started ? (
        <GameComponent gameState={gameState} />
      ) : (
        <GameLobby gameCode={code} gameState={gameState} currentUserId={currentUserId} />
      )}
    </GameWrapper>
  );
}
