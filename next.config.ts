import type { NextConfig } from "next";

// Falls back to the pre-Next.js names still set in existing .env files and on Vercel
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const nextConfig: NextConfig = {
  // Strict Mode mounts everything twice in dev, which downloads and starts the 3D robot twice
  reactStrictMode: false,
  env: {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
  },
  images: {
    // Keep in sync with OPTIMIZED_HOSTS in src/components/ui/SiteImage.tsx
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      ...(supabaseUrl
        ? [{ protocol: "https" as const, hostname: new URL(supabaseUrl).hostname }]
        : []),
    ],
    // Uploads get a unique file name, so a resized copy never goes stale
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
};

export default nextConfig;
