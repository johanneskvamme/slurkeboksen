import { FC } from "react";

export const WaitingForGame: FC = () => {
  return (
    <div className="min-h-screen-mobile flex items-center justify-center bg-gray-900 text-white">
      <div className="max-w-md rounded-lg bg-gray-800 p-8 text-center shadow-lg">
        <h1 className="mb-6 text-3xl font-bold">Chromecast Receiver</h1>
        <div className="mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto size-16 text-blue-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="mb-4 text-lg">Ready and waiting for a game to connect</p>
        <p className="mb-6 text-sm text-gray-400">
          Cast your game from a device to start playing
        </p>

        <div className="mb-6 rounded-md bg-gray-700 p-4 text-left">
          <h3 className="mb-2 font-medium text-blue-400">How to connect:</h3>
          <ol className="list-inside list-decimal space-y-2 text-sm">
            <li>Open the game on your mobile device or computer</li>
            <li>Look for the Chromecast icon in the game interface</li>
            <li>Select this TV from the available devices</li>
            <li>The game will automatically appear on this screen</li>
          </ol>
        </div>

        <div className="text-sm text-gray-400">
          <p>
            Connection Status: <span className="text-green-500">Ready</span>
          </p>
        </div>
      </div>
    </div>
  );
};
