"use client";

import { useState, useEffect, useCallback } from "react";
import { CastSession, CastSessionEvent } from "@/types/chromecast";

// Custom namespace for messaging
const CUSTOM_NAMESPACE = "urn:x-cast:com.slurkeboksen.game";

// Default Chromecast application ID
const DEFAULT_APP_ID = "EE5EE3A3"; // Default receiver app ID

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
    if (
      !window.chrome ||
      !window.chrome.cast ||
      !window.chrome.cast.isAvailable
    ) {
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
      });
      console.log("Setting up session state listener");
      console.log("castSession", castSession);
      if (!castSession) {
        console.log("State", context.getSessionState());
        if (
          context.getSessionState() === "SESSION_STARTED" ||
          context.getSessionState() === "SESSION_RESUMED"
        ) {
          setIsCasting(true);
          const session = context.getCurrentSession();
          if (session) {
            setCastSession(session);
          }
        }
      }

      // Listen for cast state changes
      context.addEventListener(
        "sessionStateChanged",
        (event: CastSessionEvent) => {
          const session = event.session;
          console.log("Session state changed:", event.sessionState);

          if (
            event.sessionState === "SESSION_STARTED" ||
            event.sessionState === "SESSION_RESUMED"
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
    } catch (e) {
      console.error("Error setting up session state listener:", e);
    }
  }, [sdkInitialized, isCastAvailable, appId, onSessionChange]);

  // Function to start or stop casting
  const toggleCast = useCallback(() => {
    if (!window.chrome || !window.chrome.cast) {
      return;
    }

    if (isCasting && castSession) {
      // End the current session
      window.cast?.framework.CastContext.getInstance().endCurrentSession(true);
      setCastSession(null);
      setIsCasting(false);
      if (onSessionChange) {
        onSessionChange(null);
      }
    } else if (sdkInitialized) {
      // Start a new session
      try {
        window.cast?.framework.CastContext.getInstance().requestSession();
      } catch (e) {
        console.error("Error requesting cast session:", e);
        setError("Failed to start casting");
      }
    }
  }, [isCasting, castSession, sdkInitialized, onSessionChange]);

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
