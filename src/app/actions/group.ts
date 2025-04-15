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

export async function addGroup(gameCode: string, groupName: string) {
  if (groupName.length === 0) {
    return new Error("Group name cannot be empty");
  }

  const supabase = await createClient();
  const { data: alreadyExists } = await supabase
    .from("group")
    .select("*")
    .eq("game_id", gameCode)
    .eq("name", groupName);
  if (alreadyExists && alreadyExists.length > 0) {
    return new Error("Group already exists");
  }
  const { error } = await supabase.from("group").insert({
    game_id: gameCode,
    name: groupName,
  });
  revalidatePath(`/game/${gameCode}/admin`);
  return error;
}

export async function deleteGroup(gameCode: string, groupName: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("group")
    .delete()
    .eq("game_id", gameCode)
    .eq("name", groupName);
  revalidatePath(`/game/${gameCode}/admin`);
  return data;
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

export async function joinGroup(
  gameCode: string,
  groupId: number,
  userId: string,
) {
  console.log("joinGroup");
  console.log({ gameCode, groupId, userId });
  const supabase = await createClient();
  const { error } = await supabase.from("group_user").insert({
    game_id: gameCode,
    group_id: groupId,
    player_id: userId,
  });
  revalidatePath(`/game/${gameCode}/player`);
  return error;
}
