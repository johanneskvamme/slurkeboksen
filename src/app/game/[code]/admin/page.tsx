import { getGame } from "@/app/actions/game";
import AdminPage from "./AdminPage";
import { getGroups } from "@/app/actions/group";

export default async function AdminPageWrapper({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const gameState = await getGame(code);
  const groups = await getGroups(code);
  if (!gameState) {
    return <div>Game not found</div>;
  }

  return (
    <AdminPage
      gameState={gameState}
      groupTags={groups?.map((group) => group.name) ?? []}
    />
  );
}
