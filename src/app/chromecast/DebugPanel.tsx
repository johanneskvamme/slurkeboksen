import { FC } from "react";

interface DebugPanelProps {
  sdkLoaded: boolean;
  isConnected: boolean;
  gameId: string | null;
  scriptLoaded: boolean;
}

export const DebugPanel: FC<DebugPanelProps> = ({
  sdkLoaded,
  isConnected,
  gameId,
  scriptLoaded,
}) => {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-primary/30 bg-[#0B3420]/95 p-4 text-xs text-white">
      <div className="container mx-auto">
        <h3 className="mb-2 text-sm font-bold">Chromecast Debug Info</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div>
            <div className="mb-1 font-medium text-white/70">Script Loaded</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${scriptLoaded ? "bg-primary" : "bg-accent"}`}
              ></span>
              {scriptLoaded ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="mb-1 font-medium text-white/70">SDK Loaded</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${sdkLoaded ? "bg-primary" : "bg-accent"}`}
              ></span>
              {sdkLoaded ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="mb-1 font-medium text-white/70">Connected</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${isConnected ? "bg-primary" : "bg-accent"}`}
              ></span>
              {isConnected ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="mb-1 font-medium text-white/70">Game ID</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${gameId ? "bg-primary" : "bg-secondary"}`}
              ></span>
              {gameId || "None"}
            </div>
          </div>
        </div>

        {/* Technical details for developers */}
        <div className="mt-4 border-t border-primary/25 pt-2">
          <p className="text-white/70">
            Custom namespace:{" "}
            <span className="text-white">urn:x-cast:com.slurkeboksen.game</span>
          </p>
          <p className="mt-1 text-white/70">
            Format:{" "}
            <span className="text-white">
              {"{ type: 'gameId', gameId: 'YOUR_GAME_ID' }"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
