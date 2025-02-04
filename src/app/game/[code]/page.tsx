import GameComponent from "./GameComponent";
import GameLobby from "./GameLobby";
import { getGameState } from "@/app/actions/game";

export default async function GamePage({
  params,
}: {
  params: { code: string };
}) {
  const gameState = await getGameState(params.code);

  if (!gameState) {
    return <div>Game not found</div>;
  }

  if (gameState.is_started) {
    return <GameComponent initialGameState={gameState} />;
  }
  return <GameLobby gameCode={params.code} gameState={gameState} />;
}
