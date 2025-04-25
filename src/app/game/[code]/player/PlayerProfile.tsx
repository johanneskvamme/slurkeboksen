"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { CameraCapture } from "@/components/CameraCapture";
import { usePlayerImageUpload } from "@/hooks/usePlayerImageUpload";
import { Player } from "@/types/game";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Group } from "@/types/group";
import { Chip } from "@/components/ui/chip";
import { joinGroups, leaveGroups } from "@/app/actions/group";
import { getPlayerDrinkCount } from "@/app/actions/player";
import { DrinkAnimation } from "../../../../components/DrinkAnimation";
import { AnimatePresence } from "framer-motion";
import { PowerUps } from "@/components/PowerUps";
import Image from "next/image";
import { PushNotificationManager } from "@/components/PushNotificationManager";

interface PlayerProfileProps {
  player: Player;
  gameCode: string;
  drinkCount: number;
  allGroups: Group[];
  currentUserGroups: Group[];
}

export function PlayerProfile({
  player: initialPlayer,
  gameCode,
  allGroups,
  currentUserGroups,
  drinkCount: initialDrinkCount,
}: PlayerProfileProps) {
  const [showCamera, setShowCamera] = useState(false);
  const [player, setPlayer] = useState(initialPlayer);
  const [drinkCount, setDrinkCount] = useState(initialDrinkCount);
  const [showDrinkAnimation, setShowDrinkAnimation] = useState(false);
  const [pendingGroups, setPendingGroups] = useState(currentUserGroups);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const { handleImageUpload, isUploading } = usePlayerImageUpload({
    gameId: gameCode,
    playerId: player.id,
    onSuccess: () => {
      setShowCamera(false);
    },
  });

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`player_profile_${player.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "player",
          filter: `id=eq.${player.id}`,
        },
        (payload) => {
          const updatedPlayer = payload.new as Player;
          setPlayer(updatedPlayer);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [player.id]);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`drink_count_${player.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `player_id=eq.${player.id}`,
        },
        async () => {
          const drinkCount = await getPlayerDrinkCount(gameCode, player.id);
          setDrinkCount(drinkCount);
          setShowDrinkAnimation(true);
          setTimeout(() => {
            setShowDrinkAnimation(false);
          }, 6000);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameCode, player.id]);

  const handleJoinGroup = (groupId: number) => {
    const group = allGroups.find((g) => g.id === groupId);
    if (!group) return;

    setPendingGroups((prev) => [...prev, group]);
    setIsDirty(true);
  };

  const handleLeaveGroup = (groupId: number) => {
    setPendingGroups((prev) => prev.filter((g) => g.id !== groupId));
    setIsDirty(true);
  };

  // Calculate available groups based on pending state
  const availableGroups = allGroups.filter(
    (group) => !pendingGroups.some((pg) => pg.id === group.id),
  );

  const handleSaveGroups = async () => {
    setIsSaving(true);
    try {
      // Leave groups that are no longer in pendingGroups
      const groupsToLeave = currentUserGroups
        .filter((group) => !pendingGroups.some((pg) => pg.id === group.id))
        .map((group) => group.id);

      // Join groups that are new in pendingGroups
      const groupsToJoin = pendingGroups
        .filter((group) => !currentUserGroups.some((cg) => cg.id === group.id))
        .map((group) => group.id);

      await Promise.all([
        leaveGroups(gameCode, groupsToLeave, player.id),
        joinGroups(gameCode, groupsToJoin, player.id),
      ]);

      setIsDirty(false);
    } catch (error) {
      console.error("Error saving group changes:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setPendingGroups(currentUserGroups);
    setIsDirty(false);
  };

  return (
    <div className="min-h-screen-dynamic bg-gradient-to-b from-green-50 to-amber-50">
      <div className="container mx-auto max-w-md p-4">
        <div className="mb-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Player Profile
          </h1>
        </div>

        <Card className="rounded-xl bg-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <PlayerAvatar
                  imageUrl={player.image_url}
                  playerName={player.name}
                  size="xl"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute -bottom-2 -right-2 rounded-full border-emerald-300 p-2 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                  onClick={() => setShowCamera((prevValue) => !prevValue)}
                  disabled={isUploading}
                >
                  <Camera className="size-4" />
                </Button>
              </div>
              <h2 className="font-display text-2xl font-bold text-emerald-800">
                {player.name}
              </h2>

              {showCamera && (<>
                <h3 className="mb-4 font-display text-lg font-medium text-emerald-800">
                  Take a Photo
                </h3>
                <CameraCapture
                  onCapture={handleImageUpload}
                  onCancel={() => setShowCamera(false)}
                /></>
              )}
            </div>
          </CardContent>
        </Card>
        <AnimatePresence mode="wait" initial={false}>
          {showDrinkAnimation && <DrinkAnimation key="drink-animation" />}
        </AnimatePresence>

        <div className="my-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Power-Ups
          </h1>
        </div>
        <Card>
          <CardContent>
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="font-body text-lg font-medium text-emerald-700">
                Slurpcoins
              </p>
              <div className="flex items-center gap-1">
                <p className="font-display text-3xl font-bold text-emerald-900">
                  {drinkCount}
                </p>
                <Image
                  src="/slurpcoin.png"
                  alt="Slurpcoin"
                  width={24}
                  height={24}
                  className="inline-block"
                />
              </div>
            </div>
            <PowerUps
              gameCode={gameCode}
              playerId={player.id}
              slurpcoins={drinkCount}
            />
          </CardContent>
        </Card>
        <div className="my-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Notifications
          </h1>
        </div>
        <Card>
          <CardContent>
            <PushNotificationManager gameId={gameCode} playerId={player.id} />
          </CardContent>
        </Card>
        <div className="my-8 flex flex-col items-center">
          <h1 className="mb-4 font-display text-4xl font-bold text-emerald-800">
            Groups
          </h1>
        </div>
        <Card>
          <CardContent>
            <h2 className="mt-4 font-display text-2xl font-bold text-emerald-800">
              Your groups
            </h2>
            <div className="my-4 flex min-h-10 flex-row flex-wrap items-center gap-2">
              {pendingGroups.length > 0 ? (
                pendingGroups.map((group) => (
                  <Chip
                    key={group.id}
                    onClick={() => handleLeaveGroup(group.id)}
                    className="cursor-pointer transition-all duration-200 hover:bg-red-50 hover:text-red-700"
                  >
                    {group.name}
                    <span className="ml-2 text-xs">×</span>
                  </Chip>
                ))
              ) : (
                <span className="text-sm text-emerald-600">
                  You haven&apos;t joined any groups yet
                </span>
              )}
            </div>

            <h2 className="font-display text-2xl font-bold text-emerald-800">
              Available groups
            </h2>
            <div className="mt-4 flex min-h-10 flex-row flex-wrap items-center gap-2">
              {availableGroups.length > 0 ? (
                availableGroups.map((group) => (
                  <Chip
                    key={group.id}
                    onClick={() => handleJoinGroup(group.id)}
                    className="cursor-pointer transition-all duration-200 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {group.name}
                    <span className="ml-2 text-xs">+</span>
                  </Chip>
                ))
              ) : (
                <span className="text-sm text-emerald-600">
                  No available groups
                </span>
              )}
            </div>

            {isDirty && (
              <div className="mt-6 flex gap-2">
                <Button
                  variant="outline"
                  className={`flex-1 ${isDirty
                    ? "border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
                    : "border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                    }`}
                  onClick={handleDiscardChanges}
                  disabled={isSaving}
                >
                  {isDirty ? "Discard Changes" : "Cancel"}
                </Button>
                <Button
                  className="flex-1 bg-emerald-800 text-white hover:bg-emerald-900"
                  onClick={handleSaveGroups}
                  disabled={!isDirty || isSaving}
                  loading={isSaving}
                >
                  Save Changes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Button
          onClick={() => router.push(`/game/${gameCode}`)}
          className="mt-4 w-full bg-emerald-800 font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-lg disabled:bg-emerald-100 disabled:text-emerald-700 disabled:hover:translate-y-0 disabled:hover:shadow-md"
          size="lg"
        >
          Back To Game
        </Button>
      </div>
    </div>
  );
}
