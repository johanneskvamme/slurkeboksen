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
    <div className="fixed inset-x-0 bottom-0 border-t border-gray-700 bg-gray-800/90 p-4 text-xs text-white">
      <div className="container mx-auto">
        <h3 className="mb-2 text-sm font-bold">Chromecast Debug Info</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div>
            <div className="mb-1 font-medium text-gray-400">Script Loaded</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${scriptLoaded ? "bg-green-500" : "bg-red-500"}`}
              ></span>
              {scriptLoaded ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="mb-1 font-medium text-gray-400">SDK Loaded</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${sdkLoaded ? "bg-green-500" : "bg-red-500"}`}
              ></span>
              {sdkLoaded ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="mb-1 font-medium text-gray-400">Connected</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`}
              ></span>
              {isConnected ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="mb-1 font-medium text-gray-400">Game ID</div>
            <div className="flex items-center">
              <span
                className={`mr-2 size-2 rounded-full ${gameId ? "bg-green-500" : "bg-yellow-500"}`}
              ></span>
              {gameId || "None"}
            </div>
          </div>
        </div>

        {/* Technical details for developers */}
        <div className="mt-4 border-t border-gray-700 pt-2">
          <p className="text-gray-400">
            Custom namespace:{" "}
            <span className="text-white">urn:x-cast:com.slurkeboksen.game</span>
          </p>
          <p className="mt-1 text-gray-400">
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
