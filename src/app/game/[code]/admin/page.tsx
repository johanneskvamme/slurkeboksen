import { getGame } from "@/app/actions/game";
import AdminPage from "./AdminPage";

export default async function AdminPageWrapper({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const gameState = await getGame(code);

  if (!gameState) {
    return <div>Game not found</div>;
  }

  return <AdminPage gameState={gameState} />;
}
