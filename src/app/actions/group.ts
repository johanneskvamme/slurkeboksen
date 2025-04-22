"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getGroups(gameCode: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("group")
    .select("*")
    .eq("game_id", gameCode);
  return data;
}

export async function addGroups(gameCode: string, groupNames: string[]) {
  if (groupNames.length === 0) return null;

  const supabase = await createClient();

  // Check for duplicates in the input
  const uniqueGroups = [...new Set(groupNames)];

  // Check for existing groups
  const { data: existingGroups } = await supabase
    .from("group")
    .select("name")
    .eq("game_id", gameCode)
    .in("name", uniqueGroups);

  if (existingGroups && existingGroups.length > 0) {
    return new Error("Some groups already exist");
  }

  const { error } = await supabase.from("group").insert(
    uniqueGroups.map((name) => ({
      game_id: gameCode,
      name,
    })),
  );

  revalidatePath(`/game/${gameCode}/admin`);
  return error;
}

export async function deleteGroups(gameCode: string, groupNames: string[]) {
  if (groupNames.length === 0) return null;

  const supabase = await createClient();
  const { error } = await supabase
    .from("group")
    .delete()
    .eq("game_id", gameCode)
    .in("name", groupNames);

  revalidatePath(`/game/${gameCode}/admin`);
  return error;
}

export async function getCurrentUserGroups(gameCode: string, userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("group_user")
    .select("*")
    .eq("game_id", gameCode)
    .eq("player_id", userId);

  return data;
}

export async function joinGroups(
  gameCode: string,
  groupIds: number[],
  userId: string,
) {
  if (groupIds.length === 0) return null;

  const supabase = await createClient();
  const { error } = await supabase.from("group_user").insert(
    groupIds.map((groupId) => ({
      game_id: gameCode,
      group_id: groupId,
      player_id: userId,
    })),
  );

  revalidatePath(`/game/${gameCode}/player`);
  return error;
}

export async function leaveGroups(
  gameCode: string,
  groupIds: number[],
  userId: string,
) {
  if (groupIds.length === 0) return null;

  const supabase = await createClient();
  const { error } = await supabase
    .from("group_user")
    .delete()
    .eq("game_id", gameCode)
    .eq("player_id", userId)
    .in("group_id", groupIds);

  revalidatePath(`/game/${gameCode}/player`);
  return error;
}

export async function addGroup(gameCode: string, groupName: string) {
  return addGroups(gameCode, [groupName]);
}

export async function deleteGroup(gameCode: string, groupName: string) {
  return deleteGroups(gameCode, [groupName]);
}

export async function joinGroup(
  gameCode: string,
  groupId: number,
  userId: string,
) {
  return joinGroups(gameCode, [groupId], userId);
}

export async function leaveGroup(
  gameCode: string,
  groupId: number,
  userId: string,
) {
  return leaveGroups(gameCode, [groupId], userId);
}
