import GameComponent from "./GameComponent";
import GameLobby from "./GameLobby";
import { getGame } from "@/app/actions/game";
import { GameWrapper } from "./GameWrapper";

export default async function GamePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const gameState = await getGame(code);

  if (!gameState) {
    return <div>Game not found</div>;
  }

  return (
    <GameWrapper gameState={gameState}>
      {gameState.is_started ? (
        <GameComponent gameState={gameState} />
      ) : (
        <GameLobby gameCode={code} gameState={gameState} />
      )}
    </GameWrapper>
  );
}
