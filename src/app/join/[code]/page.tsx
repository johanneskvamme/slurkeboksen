import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import JoinForm from "./JoinForm";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const supabase = await createClient();
  const { code } = await params;

  // Check if game exists
  const { data: game } = await supabase
    .from("game")
    .select("*")
    .eq("id", code)
    .single();

  if (!game) {
    redirect("/");
  }

  return (
    <div className="container mx-auto max-w-md p-4">
      <h1 className="mb-6 text-center text-3xl font-bold">Join Game</h1>
      <JoinForm gameCode={code} />
    </div>
  );
}
