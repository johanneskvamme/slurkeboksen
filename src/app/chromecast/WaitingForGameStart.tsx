import { FC } from "react";

export const WaitingForGameStart: FC = () => {
  return (
    <div className="text-center mt-10 p-8 bg-gray-800 rounded-lg shadow-lg max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Waiting for game to start</h2>
      <p className="mb-4">The game host needs to start the game.</p>
      <div className="animate-pulse flex space-x-4 justify-center">
        <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
        <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
        <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
      </div>
    </div>
  );
};
