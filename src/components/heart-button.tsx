"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { useEventStore } from "@/lib/event-store";

export function HeartButton({
  photoId,
  count,
  size = "md",
  onNoHearts,
}: {
  photoId: string;
  count?: number;
  size?: "sm" | "md" | "lg";
  onNoHearts?: () => void;
}) {
  const { myHearts, toggleHeart } = useEventStore();
  const on = myHearts.has(photoId);
  const [pop, setPop] = useState(0);
  const dims = { sm: "h-9 min-w-9 px-2 text-xs", md: "h-11 min-w-11 px-3 text-sm", lg: "h-14 min-w-14 px-5 text-base" }[size];
  const icon = { sm: 16, md: 18, lg: 22 }[size];

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "하트 취소" : "하트 주기"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const r = toggleHeart(photoId);
        if (r === "no-hearts-left") onNoHearts?.();
        if (r === "added") setPop((n) => n + 1);
      }}
      className={`glass-dark inline-flex items-center justify-center gap-1.5 rounded-full font-medium text-white transition active:scale-95 ${dims}`}
    >
      <Heart
        key={pop}
        size={icon}
        className={on ? "animate-[heartpop_.35s_ease-out] fill-clay text-clay" : ""}
        strokeWidth={2}
      />
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </button>
  );
}
