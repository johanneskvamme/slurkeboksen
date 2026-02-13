import { FC } from "react";

export const WaitingForGameStart: FC = () => {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-lg border border-primary/20 bg-white/95 p-8 text-center shadow-lg">
      <h2 className="mb-4 text-2xl font-semibold">Waiting for game to start</h2>
      <p className="mb-4">The game host needs to start the game.</p>
      <div className="flex animate-pulse justify-center space-x-4">
        <div className="size-3 rounded-full bg-primary"></div>
        <div className="size-3 rounded-full bg-accent"></div>
        <div className="size-3 rounded-full bg-primary"></div>
      </div>
    </div>
  );
};
