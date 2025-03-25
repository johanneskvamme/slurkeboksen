import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "cdilbdndpcinhgbbemxa.supabase.co",
      },
    ],
  },
  /* config options here */
};

export default nextConfig;
