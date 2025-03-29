import { useState, useEffect } from "react";

interface GameIdMessage {
  type: string;
  gameId: string;
}

export const useChromecast = () => {
  const [gameId, setGameId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [sdkLoaded, setSdkLoaded] = useState<boolean>(false);

  const isDev = process.env.NODE_ENV === "development";

  // Check for debug mode and gameId in query params
  useEffect(() => {
    if (isDev && typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const debugMode = urlParams.get("debug") === "true";
      const queryGameId = urlParams.get("gameId");

      if (debugMode && queryGameId) {
        setGameId(queryGameId);
        setIsConnected(true);
        setSdkLoaded(true);
        return; // Skip Chromecast initialization
      }
    }

    // Rest of your Chromecast initialization logic...
    // Only runs if not in debug mode

    // Check if SDK is available
    const checkCastSDK = () => {
      if (
        typeof window !== "undefined" &&
        window.cast &&
        window.cast.framework
      ) {
        setSdkLoaded(true);
        return true;
      }
      return false;
    };

    // Initial check
    if (checkCastSDK()) {
      return;
    }

    // Set up interval to check for SDK
    const sdkCheckInterval = setInterval(() => {
      if (checkCastSDK()) {
        clearInterval(sdkCheckInterval);
      }
    }, 1000);

    // Clean up interval
    return () => {
      clearInterval(sdkCheckInterval);
    };
  }, [isDev]);

  // Only initialize Chromecast if not in debug mode
  useEffect(() => {
    if (!sdkLoaded) {
      console.log("Waiting for Cast SDK to load...");
      return;
    }

    // Check for debug mode
    if (isDev && typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const debugMode = urlParams.get("debug") === "true";
      if (debugMode) {
        return; // Skip Chromecast initialization
      }
    }

    try {
      console.log("Initializing Chromecast receiver...");

      // Custom namespace for our game
      const CUSTOM_NAMESPACE = "urn:x-cast:com.slurkeboksen.game";

      // Initialize the receiver context
      const context = window.cast!.framework.CastReceiverContext.getInstance();

      // Add custom message listener for game ID
      context.addCustomMessageListener(CUSTOM_NAMESPACE, (event) => {
        try {
          console.log("Received custom message:", event);
          const data = event.data;

          // Check if data is an object with the right properties
          if (
            data &&
            typeof data === "object" &&
            "type" in data &&
            data.type === "gameId" &&
            "gameId" in data
          ) {
            const gameMessage = data as GameIdMessage;
            const gameIdValue = String(gameMessage.gameId);
            console.log("Received gameId:", gameIdValue);
            setGameId(gameIdValue);
            setIsConnected(true);
          } else if (typeof data === "string") {
            // Try to parse as JSON if it's a string
            try {
              const parsedData = JSON.parse(data) as Partial<GameIdMessage>;
              if (parsedData.type === "gameId" && parsedData.gameId) {
                const gameIdValue = String(parsedData.gameId);
                console.log("Received gameId (from string):", gameIdValue);
                setGameId(gameIdValue);
                setIsConnected(true);
              }
            } catch (parseError) {
              console.error("Error parsing string message:", parseError);
            }
          }
        } catch (err) {
          console.error("Error processing custom message:", err);
        }
      });

      // Add system listeners for ready and shutdown events
      context.addEventListener("ready", () => {
        console.log("Chromecast receiver is ready");
        setIsConnected(true);
      });

      context.addEventListener("shutdown", () => {
        console.log("Chromecast receiver is shutting down");
        setIsConnected(false);
      });

      // Start the receiver with our custom namespace
      context.start({
        disableIdleTimeout: true, // Prevent timeout when idle
        customNamespaces: {
          [CUSTOM_NAMESPACE]: "JSON", // Use JSON format for our namespace
        },
      });

      console.log(
        "Chromecast receiver started with namespace:",
        CUSTOM_NAMESPACE,
      );
    } catch (error) {
      console.error("Error setting up Chromecast receiver:", error);
    }
  }, [sdkLoaded, isDev]);

  return { gameId, isConnected, sdkLoaded };
};
