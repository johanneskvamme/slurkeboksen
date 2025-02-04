import GameComponent from "./GameComponent";
import GameLobby from "./GameLobby";
import { getGameState } from "@/app/actions/game";

export default async function GamePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const gameState = await getGameState(code);

  if (!gameState) {
    return <div>Game not found</div>;
  }

  if (gameState.is_started) {
    return <GameComponent gameState={gameState} />;
  }
  return <GameLobby gameCode={code} gameState={gameState} />;
}
