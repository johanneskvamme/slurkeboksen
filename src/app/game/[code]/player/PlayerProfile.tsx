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
import { joinGroup } from "@/app/actions/group";
import { getPlayerDrinkCount } from "@/app/actions/player";
import { DrinkAnimation } from "../../../../components/DrinkAnimation";
import { AnimatePresence } from "framer-motion";

interface PlayerProfileProps {
  player: Player;
  gameCode: string;
  drinkCount: number;
  groups: Group[];
  currentUserGroups: Group[];
}

export function PlayerProfile({
  player: initialPlayer,
  gameCode,
  groups,
  currentUserGroups,
  drinkCount: initialDrinkCount,
}: PlayerProfileProps) {
  const [showCamera, setShowCamera] = useState(false);
  const [player, setPlayer] = useState(initialPlayer);
  const [drinkCount, setDrinkCount] = useState(initialDrinkCount);
  const [showDrinkAnimation, setShowDrinkAnimation] = useState(false);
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

  const handleTakePhoto = () => {
    setShowCamera(true);
  };

  return (
    <div className="min-h-screen-mobile bg-gradient-to-b from-green-50 to-amber-50">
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
                  onClick={handleTakePhoto}
                  disabled={isUploading}
                >
                  <Camera className="size-4" />
                </Button>
              </div>
              <h2 className="font-display text-2xl font-bold text-emerald-800">
                {player.name}
              </h2>
              <div className="text-center">
                <p className="font-body text-lg font-medium text-emerald-700">
                  Drinks Taken
                </p>
                <p className="font-display text-3xl font-bold text-emerald-900">
                  {drinkCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <AnimatePresence mode="wait" initial={false}>
          {showDrinkAnimation && (
            <DrinkAnimation key="drink-animation" />
          )}
        </AnimatePresence>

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
            <div className="my-4 flex flex-row gap-2">
              {currentUserGroups.map((group) => (
                <Chip key={group.id}>{group.name}</Chip>
              ))}
            </div>

            <h2 className="font-display text-2xl font-bold text-emerald-800">
              Available groups
            </h2>
            <div className="mt-4 flex flex-row gap-2">
              {groups.map((group) => (
                <Chip
                  key={group.id}
                  onClick={() => joinGroup(gameCode, group.id, player.id)}
                >
                  {group.name}
                </Chip>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={() => router.push(`/game/${gameCode}`)}
          className="mt-4 w-full bg-emerald-800 font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-lg disabled:bg-emerald-100 disabled:text-emerald-700 disabled:hover:translate-y-0 disabled:hover:shadow-md"
          size="lg"
        >
          Back To Game
        </Button>

        {showCamera && (
          <div className="mt-8 rounded-xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 font-display text-lg font-medium text-emerald-800">
              Take a Photo
            </h3>
            <CameraCapture
              onCapture={handleImageUpload}
              onCancel={() => setShowCamera(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
