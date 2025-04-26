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
    <div className="min-h-screen-dynamic bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto max-w-md p-4">
        <div className="mb-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Join Game
          </h1>
          <div className="flex w-full items-center justify-center rounded-xl bg-white p-4 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="font-body text-emerald-700">Game Code:</span>
              <span className="font-mono text-lg font-bold text-emerald-900">
                {code}
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <JoinForm gameCode={code} />
        </div>
      </div>
    </div>
  );
}
