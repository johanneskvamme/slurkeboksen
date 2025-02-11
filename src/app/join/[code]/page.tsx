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
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-3xl font-bold mb-6 text-center">Join Game</h1>
      <JoinForm gameCode={code} />
    </div>
  );
}
