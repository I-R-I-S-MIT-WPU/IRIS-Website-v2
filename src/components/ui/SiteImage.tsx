"use client";

import { useState } from "react";
import Image from "next/image";

// Keep in sync with images.remotePatterns in next.config.ts
const OPTIMIZED_HOSTS = [
  "images.unsplash.com",
  new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname,
];

function canOptimize(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZED_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

interface SiteImageProps {
  src: string | null | undefined;
  alt: string;
  /** Displayed width, as in <img sizes>. Decides which resized version is downloaded. */
  sizes: string;
  className?: string;
  style?: React.CSSProperties;
  /** Set for the main image at the top of a page. */
  eager?: boolean;
}

/**
 * Image uploaded or linked from the dashboard. Uploads are often multi-megabyte originals,
 * so serve them resized. The dashboard accepts any URL, and next/image throws on hosts that
 * are not configured, so those use a plain <img>, as does anything the resizer fails on
 * (it gives up when the original takes over 7 seconds to download).
 */
export default function SiteImage({ src, alt, sizes, className, style, eager }: SiteImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const loading = eager ? "eager" : "lazy";
  const fetchPriority = eager ? "high" : "auto";

  if (!src || src === failedSrc || !canOptimize(src)) {
    return (
      <img
        src={src || undefined}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        className={className}
        style={style}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={900}
      sizes={sizes}
      loading={loading}
      fetchPriority={fetchPriority}
      onError={() => setFailedSrc(src)}
      className={className}
      style={style}
    />
  );
}
