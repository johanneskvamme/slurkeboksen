import GameComponent from "./GameComponent";
import GameLobby from "./GameLobby";
import { getGame } from "@/app/actions/game";
import { GameWrapper } from "./GameWrapper";
import { cookies } from "next/headers";

export default async function GamePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const gameState = await getGame(code);
  const currentUserId = (await cookies()).get("currentUserId")?.value;

  if (!gameState) {
    return <div>Game not found</div>;
  }

  return (
    <GameWrapper gameState={gameState}>
      {gameState.is_started ? (
        <GameComponent gameState={gameState} />
      ) : (
        <GameLobby
          gameCode={code}
          gameState={gameState}
          currentUserId={currentUserId ?? null}
        />
      )}
    </GameWrapper>
  );
}
