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
    <div className="fixed bottom-0 left-0 right-0 bg-gray-800 bg-opacity-90 text-white p-4 border-t border-gray-700 text-xs">
      <div className="container mx-auto">
        <h3 className="font-bold mb-2 text-sm">Chromecast Debug Info</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="font-medium mb-1 text-gray-400">Script Loaded</div>
            <div className="flex items-center">
              <span
                className={`h-2 w-2 rounded-full mr-2 ${
                  scriptLoaded ? "bg-green-500" : "bg-red-500"
                }`}
              ></span>
              {scriptLoaded ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="font-medium mb-1 text-gray-400">SDK Loaded</div>
            <div className="flex items-center">
              <span
                className={`h-2 w-2 rounded-full mr-2 ${
                  sdkLoaded ? "bg-green-500" : "bg-red-500"
                }`}
              ></span>
              {sdkLoaded ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="font-medium mb-1 text-gray-400">Connected</div>
            <div className="flex items-center">
              <span
                className={`h-2 w-2 rounded-full mr-2 ${
                  isConnected ? "bg-green-500" : "bg-red-500"
                }`}
              ></span>
              {isConnected ? "Yes" : "No"}
            </div>
          </div>
          <div>
            <div className="font-medium mb-1 text-gray-400">Game ID</div>
            <div className="flex items-center">
              <span
                className={`h-2 w-2 rounded-full mr-2 ${
                  gameId ? "bg-green-500" : "bg-yellow-500"
                }`}
              ></span>
              {gameId || "None"}
            </div>
          </div>
        </div>

        {/* Technical details for developers */}
        <div className="mt-4 pt-2 border-t border-gray-700">
          <p className="text-gray-400">
            Custom namespace:{" "}
            <span className="text-white">urn:x-cast:com.slurkeboksen.game</span>
          </p>
          <p className="text-gray-400 mt-1">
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
