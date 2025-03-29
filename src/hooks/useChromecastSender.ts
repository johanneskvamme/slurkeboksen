"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CastSession,
  CastSessionEvent,
  CastStateEvent,
} from "@/types/chromecast";

// Custom namespace for messaging
const CUSTOM_NAMESPACE = "urn:x-cast:com.slurkeboksen.game";

// Default Chromecast application ID
const DEFAULT_APP_ID = "EE5EE3A3"; // Default receiver app ID

// Cast state constants
const CAST_STATE = {
  NO_DEVICES_AVAILABLE: "NO_DEVICES_AVAILABLE",
  NOT_CONNECTED: "NOT_CONNECTED",
  CONNECTING: "CONNECTING",
  CONNECTED: "CONNECTED",
};

interface UseChromecastSenderProps {
  appId?: string;
  onSessionChange?: (session: CastSession | null) => void;
}

interface UseChromecastSenderResult {
  scriptLoaded: boolean;
  setScriptLoaded: (loaded: boolean) => void;
  sdkInitialized: boolean;
  isCastAvailable: boolean;
  isCasting: boolean;
  castSession: CastSession | null;
  error: string | null;
  toggleCast: () => void;
  sendMessage: (message: Record<string, unknown>) => void;
}

export function useChromecastSender({
  appId = DEFAULT_APP_ID,
  onSessionChange,
}: UseChromecastSenderProps = {}): UseChromecastSenderResult {
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [sdkInitialized, setSdkInitialized] = useState(false);
  const [isCastAvailable, setIsCastAvailable] = useState(false);
  const [isCasting, setIsCasting] = useState(false);
  const [castSession, setCastSession] = useState<CastSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Function to send a message to the receiver
  const sendMessage = useCallback(
    (message: Record<string, unknown>) => {
      if (!castSession) {
        console.error("No active cast session");
        return;
      }

      try {
        console.log("Sending message to receiver:", message);

        castSession.sendMessage(
          CUSTOM_NAMESPACE,
          message,
          () => console.log("Message sent successfully"),
          (error: Error) => console.error("Error sending message:", error),
        );
      } catch (e) {
        console.error("Error sending message:", e);
        setError("Failed to send message to TV");
      }
    },
    [castSession],
  );

  // Handler for when a new session is created
  const sessionListener = useCallback(
    (session: CastSession) => {
      console.log("New session:", session);
      setCastSession(session);
      setIsCasting(true);

      if (onSessionChange) {
        onSessionChange(session);
      }
    },
    [onSessionChange],
  );

  // Handler for receiver availability
  const receiverListener = useCallback((availability: string) => {
    console.log("Receiver availability:", availability);
    setIsCastAvailable(
      availability === window.chrome?.cast?.ReceiverAvailability.AVAILABLE,
    );
  }, []);

  // Handler for successful API initialization
  const onInitSuccess = useCallback(() => {
    console.log("Cast API initialized successfully");
    setSdkInitialized(true);
  }, []);

  // Handler for API initialization errors
  const onError = useCallback((error: Error) => {
    console.error("Cast API initialization error:", error);
    setError("Error initializing Chromecast");
  }, []);

  // Function to initialize the Cast API
  const initializeCastApi = useCallback(() => {
    console.log("Checking for Cast API initialization");
    if (!window.chrome) {
      return;
    }
    if (!window.chrome.cast || !window.chrome.cast.isAvailable) {
      console.log("Cast API not available yet, waiting...");
      setTimeout(initializeCastApi, 1000);
      return;
    }

    try {
      console.log("Initializing Cast API");
      const sessionRequest = new window.chrome.cast.SessionRequest(appId);
      const apiConfig = new window.chrome.cast.ApiConfig(
        sessionRequest,
        sessionListener,
        receiverListener,
        window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
      );

      window.chrome.cast.initialize(apiConfig, onInitSuccess, onError);
    } catch (e) {
      console.error("Error initializing Cast API:", e);
      setError("Failed to initialize Chromecast API");
    }
  }, [appId, sessionListener, receiverListener, onInitSuccess, onError]);

  // Initialize the Cast API when the script is loaded
  useEffect(() => {
    if (scriptLoaded) {
      console.log("Script loaded");
      // Wait for the Cast framework to become available
      if (
        !window.__gcastAvailable &&
        window.chrome &&
        window.chrome.cast &&
        !window.chrome.cast.isAvailable
      ) {
        window.__gcastAvailable = () => {
          initializeCastApi();
        };
      } else {
        initializeCastApi();
      }
    }
  }, [scriptLoaded, initializeCastApi]);

  // Configure the Cast context and set up session state listener
  useEffect(() => {
    if (!sdkInitialized || !window.chrome || !window.chrome.cast) return;

    try {
      const context = window.cast?.framework.CastContext.getInstance();
      if (!context) return;

      // Configure default options
      context.setOptions({
        receiverApplicationId: appId,
        autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
        resumeSavedSession: true,
      });

      // Check if there's an existing session
      try {
        const existingSession = context.getCurrentSession();
        console.log(
          "Checking for existing cast session:",
          existingSession ? "Found" : "None",
        );

        if (existingSession) {
          console.log("Found existing cast session");
          setCastSession(existingSession);
          setIsCasting(true);
          if (onSessionChange) {
            onSessionChange(existingSession);
          }
        }
      } catch (sessionError) {
        console.error("Error checking for existing session:", sessionError);
      }

      // Listen for cast state changes
      context.addEventListener(
        "sessionstatechanged",
        (event: CastSessionEvent) => {
          const session = event.session;
          console.log("Session state changed:", event.sessionState);

          if (
            event.sessionState ===
              window.cast?.framework.SessionState.SESSION_RESUMED ||
            event.sessionState ===
              window.cast?.framework.SessionState.SESSION_STARTED
          ) {
            setCastSession(session);
            setIsCasting(true);
            if (onSessionChange) {
              onSessionChange(session);
            }
          } else if (event.sessionState === "SESSION_ENDED") {
            setCastSession(null);
            setIsCasting(false);
            if (onSessionChange) {
              onSessionChange(null);
            }
          }
        },
      );

      // Listen for cast state changes
      context.addEventListener("caststatechanged", (event: CastStateEvent) => {
        console.log("Cast state changed:", event.castState);

        switch (event.castState) {
          case CAST_STATE.NO_DEVICES_AVAILABLE:
            setIsCastAvailable(false);
            break;
          case CAST_STATE.NOT_CONNECTED:
            setIsCastAvailable(true);
            setIsCasting(false);
            break;
          case CAST_STATE.CONNECTED:
            setIsCastAvailable(true);
            setIsCasting(true);
            break;
          case CAST_STATE.CONNECTING:
            setIsCastAvailable(true);
            break;
        }
      });
    } catch (e) {
      console.error("Error setting up state listeners:", e);
    }
  }, [sdkInitialized, isCastAvailable, appId, onSessionChange]);

  // Function to start or stop casting
  const toggleCast = useCallback(() => {
    if (!window.chrome || !window.chrome.cast) {
      console.log("Chrome cast not available");
      return;
    }

    if (isCasting && castSession) {
      try {
        const context = window.cast?.framework.CastContext.getInstance();
        if (context) {
          context.endCurrentSession(true);
          setCastSession(null);
          setIsCasting(false);
          if (onSessionChange) {
            onSessionChange(null);
          }
        }
      } catch (e) {
        console.error("Error ending cast session:", e);
        setError("Failed to stop casting");
      }
    } else if (sdkInitialized) {
      try {
        const context = window.cast?.framework.CastContext.getInstance();
        if (!context) {
          console.error("Cast context not available");
          setError("Cast context not available");
          return;
        }

        context.setOptions({
          receiverApplicationId: appId,
          autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
          resumeSavedSession: true,
        });

        console.log("Requesting cast session...");
        try {
          context.requestSession();
          console.log("Session requested successfully");
        } catch (error: unknown) {
          if (error instanceof Error) {
            if (!error.message.includes("cancel")) {
              console.error("Error requesting session:", error);
              setError(`Failed to start casting: ${error.message}`);
            } else {
              console.log("Cast session request cancelled by user");
            }
          } else {
            console.error("Unknown cast error type:", error);
            setError("Failed to start casting due to an unknown error");
          }
        }
      } catch (e) {
        console.error("Error requesting cast session:", e);
        setError("Failed to start casting");
      }
    } else {
      console.log("SDK not initialized yet");
      setError("Chromecast not fully initialized yet");
    }
  }, [isCasting, castSession, sdkInitialized, onSessionChange, appId]);

  return {
    scriptLoaded,
    setScriptLoaded,
    sdkInitialized,
    isCastAvailable,
    isCasting,
    castSession,
    error,
    toggleCast,
    sendMessage,
  };
}

// Utility function to handle script loading errors
export function handleScriptError(): string {
  const errorMessage = "Failed to load Chromecast SDK";
  console.error(errorMessage);
  return errorMessage;
}
