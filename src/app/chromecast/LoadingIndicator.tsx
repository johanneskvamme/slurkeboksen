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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#062614] text-white">
      <div className="text-center">
        <div className="mx-auto mb-8 size-16 animate-spin rounded-full border-y-2 border-primary"></div>
        <h1 className="mb-4 text-2xl font-bold">{message}</h1>
        {subtitle && <p className="text-white/75">{subtitle}</p>}
      </div>
    </div>
  );
};
