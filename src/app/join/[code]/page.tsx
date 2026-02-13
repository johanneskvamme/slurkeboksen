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
    <div className="heineken-page-bg min-h-screen-dynamic">
      <div className="container mx-auto max-w-md p-4">
        <div className="mb-8 flex flex-col items-center">
          <h1 className="heineken-title mb-4 text-4xl">
            Join Game
          </h1>
          <div className="flex w-full items-center justify-center rounded-xl border border-primary/10 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <span className="font-body text-primary/90">Game Code:</span>
              <span className="font-mono text-lg font-bold text-primary">
                {code}
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-primary/10 bg-white/95 p-6 shadow-lg backdrop-blur-sm">
          <JoinForm gameCode={code} />
        </div>
      </div>
    </div>
  );
}
