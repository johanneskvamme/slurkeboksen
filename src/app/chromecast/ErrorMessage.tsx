import { FC } from "react";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorMessage: FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#062614] text-white">
      <div className="mx-auto max-w-md rounded-lg border border-accent/40 bg-[#0B3420] p-6 text-center shadow-lg">
        <div className="mb-4 text-accent">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto size-16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="mb-4 text-2xl font-bold">Error</h1>
        <p className="mb-6 text-white/75">{message}</p>

        {onRetry && (
          <button
            className="rounded-md bg-primary px-6 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
            onClick={onRetry}
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};
