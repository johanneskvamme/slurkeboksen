"use client";

import { FC, useEffect } from "react";
import Script from "next/script";
import {
  useChromecastSender,
  handleScriptLoad,
  handleScriptError,
} from "@/hooks/useChromecastSender";

interface ChromecastButtonProps {
  gameId: string;
  onCastingChange?: (isCasting: boolean) => void;
  className?: string;
}

export const ChromecastButton: FC<ChromecastButtonProps> = ({
  gameId,
  onCastingChange,
  className = "",
}) => {
  // Use our custom Chromecast hook
  const {
    setScriptLoaded,
    sdkInitialized,
    isCastAvailable,
    isCasting,
    error,
    toggleCast,
    sendMessage,
  } = useChromecastSender({
    onSessionChange: (session) => {
      if (onCastingChange) {
        onCastingChange(!!session);
      }
    },
  });

  // Send the gameId whenever casting starts
  useEffect(() => {
    if (isCasting) {
      // Send the gameId to the receiver
      sendMessage({
        type: "gameId",
        gameId: gameId,
      });
    }
  }, [isCasting, gameId, sendMessage]);

  console.log({ isCastAvailable, sdkInitialized });
  return (
    <>
      <Script
        src="https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1"
        strategy="lazyOnload"
        onLoad={() => {
          setScriptLoaded(true);
        }}
        onError={() => {
          handleScriptError();
        }}
      />

      <button
        onClick={toggleCast}
        disabled={!isCastAvailable || !sdkInitialized}
        className={`flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 transition-colors rounded-md px-4 py-2 ${
          isCasting ? "text-blue-400" : "text-white"
        } ${
          !isCastAvailable || !sdkInitialized
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer"
        } ${className}`}
        title={isCasting ? "Disconnect from Chromecast" : "Cast to TV"}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M 6 6 C 4.897 6 4 6.897 4 8 L 4 12 L 6 12 L 6 8 L 26 8 L 26 24 L 18 24 L 18 26 L 26 26 C 27.103 26 28 25.103 28 24 L 28 8 C 28 6.897 27.103 6 26 6 L 6 6 z M 4 14 L 4 16 C 9.169375 16 13.436179 19.942273 13.949219 24.978516 C 13.983421 25.314265 14 25.655375 14 26 L 16 26 C 16 19.383 10.617 14 4 14 z M 4 18 L 4 20 C 7.309 20 10 22.691 10 26 L 12 26 C 12 21.589 8.411 18 4 18 z M 4 22 L 4 26 L 8 26 C 8 23.791 6.209 22 4 22 z" />
        </svg>
        <span>{isCasting ? "Disconnect" : "Cast"}</span>
      </button>

      {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
    </>
  );
};
