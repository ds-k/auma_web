"use client";

import { useEffect, useRef, useState } from "react";

const TINTS = [
  ["#cfc6b8", "#8d7f6c"],
  ["#d9cfc4", "#9b8573"],
  ["#c7ccc4", "#6f7a6c"],
  ["#d6c8c0", "#8a6f66"],
  ["#cbc7c0", "#5f5b55"],
];

function tintFor(seed: string) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
}

/** <img> that degrades to a soft tinted card if the source fails (offline, removed sample image). */
export function Photo({
  src,
  alt,
  className = "",
  seed,
  eager,
  ratio,
}: {
  src: string;
  alt: string;
  className?: string;
  seed?: string;
  eager?: boolean;
  /** width/height, reserves space before the image loads */
  ratio?: number;
}) {
  const style = ratio ? { aspectRatio: String(ratio) } : undefined;
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // An image can fail before React hydrates and attaches onError; catch that case too.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);
  if (failed) {
    const [a, b] = tintFor(seed ?? src);
    return (
      <div
        role="img"
        aria-label={alt}
        className={className}
        style={{ ...style, background: `radial-gradient(120% 90% at 30% 20%, ${a}, ${b})` }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- user uploads come from many origins and data: URLs
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
