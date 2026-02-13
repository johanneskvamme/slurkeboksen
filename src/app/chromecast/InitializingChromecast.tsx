import { FC } from "react";

export const InitializingChromecast: FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#062614] text-white">
      <div className="max-w-md rounded-lg border border-primary/35 bg-[#0B3420] p-8 text-center shadow-lg">
        <h1 className="mb-6 text-3xl font-bold">Initializing Chromecast</h1>
        <div className="mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto size-16 animate-pulse text-primary"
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
        <p className="mb-4 text-lg">Initializing Chromecast receiver...</p>
        <p className="mb-6 text-sm text-white/70">
          SDK loaded and establishing connection to your TV
        </p>

        <div className="mb-4 rounded-md border border-primary/20 bg-[#114329] p-4 text-left">
          <h3 className="mb-2 font-medium text-primary">Receiver Status:</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center">
              <span className="mr-2 size-2 rounded-full bg-primary"></span>
              Chromecast SDK loaded
            </li>
            <li className="flex items-center">
              <span className="mr-2 size-2 rounded-full bg-primary"></span>
              Initializing receiver
            </li>
            <li className="flex items-center">
              <span className="mr-2 size-2 animate-pulse rounded-full bg-secondary"></span>
              Waiting for connection...
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
