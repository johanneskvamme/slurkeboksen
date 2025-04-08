"use client";

import { useEffect, useState } from "react";
import { Game, GameState } from "@/types/game";
import { createClient } from "@/lib/supabase/client";
import { getGameState } from "../../actions/game";
import Roulette from "@/components/Roulette";
import RandomLoadingMessage from "@/components/RandomLoadingMessage";

interface GameInProgressProps {
  gameState: Game;
  initialState: GameState | null;
  theme?: "light" | "dark";
}

export default function GameInProgress({
  gameState,
  initialState,
  theme = "light",
}: GameInProgressProps) {
  const [currentState, setCurrentState] = useState<GameState | null>(
    initialState,
  );
  const [localPlayers, setLocalPlayers] = useState(gameState.players);

  useEffect(() => {
    const supabase = createClient();

    const gameChannel = supabase
      .channel(`game_in_progress_${gameState.code}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "event",
          filter: `game_id=eq.${gameState.code}`,
        },
        async () => {
          const newGameState = await getGameState(gameState.code);
          setCurrentState(newGameState);
        },
      )
      .subscribe();

    const playerChannel = supabase
      .channel(`game_players_${gameState.code}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "player",
          filter: `game_id=eq.${gameState.code}`,
        },
        (payload) => {
          const updatedPlayer = payload.new as Game["players"][0];
          setLocalPlayers((prevPlayers) =>
            prevPlayers.map((p) =>
              p.id === updatedPlayer.id ? updatedPlayer : p,
            ),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(gameChannel);
      supabase.removeChannel(playerChannel);
    };
  }, [gameState.code]);

  if (!currentState) {
    return null;
  } else if (
    currentState?.type === "IDLE" ||
    currentState?.type === "WAITING_FOR_NEXT_DRAW"
  ) {
    return <RandomLoadingMessage />;
  }

  return (
    <Roulette
      key={currentState?.selected_player.id}
      names={localPlayers}
      winner={currentState?.selected_player}
      theme={theme}
    />
  );
}
