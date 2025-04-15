import { FC } from "react";

interface LoadingIndicatorProps {
  message: string;
  subtitle?: string;
}

export const LoadingIndicator: FC<LoadingIndicatorProps> = ({
  message,
  subtitle,
}) => {
  return (
    <div className="flex min-h-screen-mobile flex-col items-center justify-center bg-gray-900 text-white">
      <div className="text-center">
        <div className="mx-auto mb-8 size-16 animate-spin rounded-full border-y-2 border-blue-500"></div>
        <h1 className="mb-4 text-2xl font-bold">{message}</h1>
        {subtitle && <p className="text-gray-300">{subtitle}</p>}
      </div>
    </div>
  );
};
