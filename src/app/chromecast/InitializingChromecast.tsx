import { FC } from "react";

export const InitializingChromecast: FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
      <div className="text-center p-8 bg-gray-800 rounded-lg shadow-lg max-w-md">
        <h1 className="text-3xl font-bold mb-6">Initializing Chromecast</h1>
        <div className="mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-16 w-16 mx-auto text-blue-500 animate-pulse"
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
        <p className="text-lg mb-4">Initializing Chromecast receiver...</p>
        <p className="text-sm text-gray-400 mb-6">
          SDK loaded and establishing connection to your TV
        </p>

        <div className="text-left bg-gray-700 p-4 rounded-md mb-4">
          <h3 className="font-medium mb-2 text-blue-400">Receiver Status:</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center">
              <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
              Chromecast SDK loaded
            </li>
            <li className="flex items-center">
              <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
              Initializing receiver
            </li>
            <li className="flex items-center">
              <span className="h-2 w-2 bg-yellow-500 animate-pulse rounded-full mr-2"></span>
              Waiting for connection...
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
