import { cookies } from "next/headers";
import { getPlayer, getPlayerDrinkCount } from "@/app/actions/player";
import { PlayerProfile } from "./PlayerProfile";

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const currentUserId = (await cookies()).get("currentUserId")?.value;

  if (!currentUserId) {
    return <div>Please log in to view your profile</div>;
  }

  const [player, drinkCount] = await Promise.all([
    getPlayer(currentUserId),
    getPlayerDrinkCount(code, currentUserId),
  ]);

  if (!player) {
    return <div>Player not found</div>;
  }

  return (
    <PlayerProfile player={player} gameCode={code} drinkCount={drinkCount} />
  );
}
