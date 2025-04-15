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
  revalidatePath(`/game/${gameCode}`);
  return error;
}

export async function deleteGroup(gameCode: string, groupName: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("group")
    .delete()
    .eq("game_id", gameCode)
    .eq("name", groupName);
  revalidatePath(`/game/${gameCode}`);
  return data;
}
