"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useChromecast } from "./useChromecast";
import { Game, GameState } from "@/types/game";
import { getGame, getGameState } from "../actions/game";
import { LoadingIndicator } from "./LoadingIndicator";
import { ErrorMessage } from "./ErrorMessage";
import { InitializingChromecast } from "./InitializingChromecast";
import { WaitingForGame } from "./WaitingForGame";
import { ChromeCastGameView } from "./ChromeCastGameView";
import { DebugPanel } from "./DebugPanel";

export function ChromeCastPage() {
  const { gameId, isConnected, sdkLoaded } = useChromecast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [gameData, setGameData] = useState<Game | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState<boolean>(false);
  const [showDebug, setShowDebug] = useState<boolean>(false);

  // Function to retry loading the game
  const handleRetry = () => {
    if (gameId) {
      fetchGameData(gameId);
    } else {
      window.location.reload();
    }
  };

  // Function to fetch game data
  const fetchGameData = async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const game = await getGame(id);
      setGameData(game);

      if (game) {
        const state = await getGameState(id);
        setGameState(state);
      }
    } catch (err) {
      console.error("Error fetching game data:", err);
      setError("Failed to load game data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (gameId) {
      fetchGameData(gameId);
    }
  }, [gameId]);

  // Check for debug mode via URL parameter
  useEffect(() => {
    if (typeof window !== "undefined") {
      const requestWakeLock = () => {
        if (document.visibilityState === "visible") {
          navigator.wakeLock.request("screen");
        }
      };
      document.addEventListener("visibilitychange", requestWakeLock);
      navigator.wakeLock.request("screen");

      const urlParams = new URLSearchParams(window.location.search);
      setShowDebug(urlParams.get("debug") === "true");

      // Enable debug mode with keyboard shortcut
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.ctrlKey && e.shiftKey && e.key === "D") {
          setShowDebug((prev) => !prev);
        }
      };

      window.addEventListener("keydown", handleKeyDown);

      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        document.removeEventListener("visibilitychange", requestWakeLock);
      };
    }
  }, []);

  // Determine what to render based on app state
  const renderContent = () => {
    if (!scriptLoaded || !sdkLoaded) {
      return (
        <LoadingIndicator
          message="Loading Chromecast SDK..."
          subtitle="Preparing the receiver application"
        />
      );
    }

    if (isLoading) {
      return (
        <LoadingIndicator
          message="Loading game..."
          subtitle="Please wait while we connect to the game"
        />
      );
    }

    if (error) {
      return <ErrorMessage message={error} onRetry={handleRetry} />;
    }

    if (!isConnected) {
      return <InitializingChromecast />;
    }

    if (!gameId) {
      return <WaitingForGame />;
    }

    if (!gameData) {
      return (
        <LoadingIndicator
          message="Game Connected"
          subtitle={`Game ID: ${gameId} - Loading game data...`}
        />
      );
    }

    return <ChromeCastGameView gameData={gameData} gameState={gameState} />;
  };

  return (
    <>
      <Script
        src="https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js"
        strategy="lazyOnload"
        onLoad={() => {
          console.log("Chromecast Receiver SDK loaded");
          setScriptLoaded(true);
        }}
        onError={() => {
          console.error("Failed to load Chromecast Receiver SDK");
          setError(
            "Failed to load Chromecast SDK. Please check your internet connection and try again.",
          );
        }}
      />
      {renderContent()}
      {showDebug && (
        <DebugPanel
          sdkLoaded={sdkLoaded}
          isConnected={isConnected}
          gameId={gameId}
          scriptLoaded={scriptLoaded}
        />
      )}
    </>
  );
}

// Default export is needed for Next.js pages
export default ChromeCastPage;
