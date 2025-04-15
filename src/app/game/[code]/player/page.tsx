import { cookies } from "next/headers";
import { getPlayer, getPlayerDrinkCount } from "@/app/actions/player";
import { PlayerProfile } from "./PlayerProfile";
import { getCurrentUserGroups, getGroups } from "@/app/actions/group";

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  console.log("PlayerPage");
  console.log({ code: await params });
  const { code } = await params;
  console.log({ cookies: await cookies() });
  const currentUserId = (await cookies()).get(`currentUserId-${code}`)?.value;
  console.log({ currentUserId });

  if (!currentUserId) {
    return <div>Please log in to view your profile</div>;
  }

  const [player, drinkCount, groups, currentUserGroups] = await Promise.all([
    getPlayer(currentUserId),
    getPlayerDrinkCount(code, currentUserId),
    getGroups(code),
    getCurrentUserGroups(code, currentUserId),
  ]);

  if (!player) {
    return <div>Player not found</div>;
  }

  const validGroups = groups?.filter((group) => group.name !== null) ?? [];
  const validCurrentUserGroups =
    groups?.filter((group) =>
      currentUserGroups?.some((groupUser) => groupUser.group_id === group.id),
    ) ?? [];

  return (
    <PlayerProfile
      player={player}
      gameCode={code}
      drinkCount={drinkCount}
      groups={validGroups}
      currentUserGroups={validCurrentUserGroups}
    />
  );
}
