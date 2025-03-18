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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-8"></div>
        <h1 className="text-2xl font-bold mb-4">{message}</h1>
        {subtitle && <p className="text-gray-300">{subtitle}</p>}
      </div>
    </div>
  );
};
