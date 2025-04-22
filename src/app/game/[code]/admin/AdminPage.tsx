"use client";

import { leaveGame, updateGameSettings } from "@/app/actions/game";
import { addGroups, deleteGroups } from "@/app/actions/group";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { Game, Player } from "@/types/game";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AdminPageProps {
  gameState: Game;
  groupTags: string[];
}

export default function AdminPage({ gameState, groupTags }: AdminPageProps) {
  const [players, setPlayers] = useState<Player[]>(gameState.players);
  const [minTime, setMinTime] = useState(gameState.min_interval);
  const [maxTime, setMaxTime] = useState(gameState.max_interval);
  const [isDirty, setIsDirty] = useState(false);
  const [tagError, setTagError] = useState<string | null>(null);
  const [pendingTags, setPendingTags] = useState<string[]>(groupTags);
  const [tagsToAdd, setTagsToAdd] = useState<string[]>([]);
  const [tagsToRemove, setTagsToRemove] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game_admin_${gameState.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameState.code}`,
        },
        async () => {
          const { data } = await supabase
            .from("player")
            .select("id, name, image_url")
            .eq("game_id", gameState.code)
            .order("created_at", { ascending: true });

          if (data) {
            setPlayers(data);
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "player",
        },
        async (payload) => {
          const deletedId = payload.old.id as string;
          setPlayers((current) =>
            current.filter((player) => player.id !== deletedId),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameState.code]);

  const handleTimeChange = (type: "min" | "max", value: number) => {
    if (type === "min") {
      setMinTime(value);
    } else {
      setMaxTime(value);
    }
    setIsDirty(true);
  };

  const handleSaveAndBack = async () => {
    setIsSaving(true);
    try {
      await updateGameSettings(gameState.code, minTime, maxTime);

      if (tagsToAdd.length > 0) {
        await addGroups(gameState.code, tagsToAdd);
      }

      if (tagsToRemove.length > 0) {
        await deleteGroups(gameState.code, tagsToRemove);
      }

      router.push(`/game/${gameState.code}`);
    } catch (error) {
      console.error("Error saving changes:", error);
      setIsSaving(false);
    }
  };

  const handleDiscardAndBack = () => {
    router.push(`/game/${gameState.code}`);
  };

  const handleKick = async (playerId: string) => {
    await leaveGame(gameState.code, playerId);
  };

  const handleTagAdd = (tag: string) => {
    if (tag.length === 0) {
      setTagError("Group name cannot be empty");
      return;
    }

    if (pendingTags.includes(tag)) {
      setTagError("Group already exists");
      return;
    }

    setPendingTags((prev) => [...prev, tag]);
    setTagsToAdd((prev) => [...prev, tag]);
    setTagsToRemove((prev) => prev.filter((t) => t !== tag));
    setIsDirty(true);
    setTagError(null);
  };

  const handleTagRemove = (tag: string) => {
    setPendingTags((prev) => prev.filter((t) => t !== tag));
    setTagsToRemove((prev) => [...prev, tag]);
    setTagsToAdd((prev) => prev.filter((t) => t !== tag));
    setIsDirty(true);
  };

  return (
    <div className="min-h-screen-mobile bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto max-w-4xl p-4">
        <div className="mb-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Game Settings
          </h1>
          <div className="flex w-full items-center justify-between rounded-xl bg-white p-4 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="font-body text-emerald-700">Game Code:</span>
              <span className="font-mono text-lg font-bold text-emerald-900">
                {gameState.code}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-lg">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {players.map((player) => (
              <Card
                key={player.id}
                className="rounded-xl bg-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <PlayerAvatar
                      imageUrl={player.image_url}
                      playerName={player.name}
                    />
                    <span className="truncate font-medium text-emerald-900">
                      {player.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleKick(player.id)}
                      className="text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      Kick
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="minTime" className="font-body text-emerald-700">
                Minimum Time (seconds)
              </Label>
              <Input
                id="minTime"
                type="number"
                value={minTime}
                onChange={(e) =>
                  handleTimeChange("min", parseInt(e.target.value))
                }
                min={1}
                max={maxTime}
                className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxTime" className="font-body text-emerald-700">
                Maximum Time (seconds)
              </Label>
              <Input
                id="maxTime"
                type="number"
                value={maxTime}
                onChange={(e) =>
                  handleTimeChange("max", parseInt(e.target.value))
                }
                min={minTime}
                max={300}
                className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
              />
            </div>
            <Input
              type="text"
              placeholder="Add a group tag, press enter to submit"
              className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
              onKeyUp={(e) => {
                if (e.key === "Enter") {
                  const target = e.currentTarget;
                  handleTagAdd(target.value);
                  target.value = "";
                }
              }}
              onBlur={(e) => {
                const target = e.currentTarget;
                handleTagAdd(target.value);
                target.value = "";
              }}
            />
            <div className="flex flex-wrap gap-2">
              {pendingTags.map((tag) => (
                <Chip key={tag} onRemove={() => handleTagRemove(tag)}>
                  {tag}
                </Chip>
              ))}
            </div>
            {tagError && <div className="text-red-500">{tagError}</div>}

            <div className="flex gap-2">
              <Button
                variant="outline"
                className={`flex-1 ${
                  isDirty
                    ? "border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
                    : "border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                }`}
                onClick={handleDiscardAndBack}
                disabled={isSaving}
              >
                {isDirty ? "Discard Changes" : "Cancel"}
              </Button>
              <Button
                className="flex-1 bg-emerald-800 text-white hover:bg-emerald-900"
                onClick={handleSaveAndBack}
                disabled={!isDirty || isSaving}
                loading={isSaving}
              >
                Save & Go Back
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
