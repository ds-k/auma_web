"use client";

import { useEffect, useState } from "react";

export function useCountdown(targetIso: string) {
  const target = new Date(targetIso).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, target - (now ?? target));
  return {
    ready: now !== null,
    done: now !== null && ms === 0,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Compact "21:48:10" style timer. */
export function Countdown({ to, className = "" }: { to: string; className?: string }) {
  const c = useCountdown(to);
  if (!c.ready) return <span className={className}>--:--:--</span>;
  if (c.done) return <span className={className}>마감</span>;
  const h = c.days * 24 + c.hours;
  return <span className={`tabular-nums ${className}`}>{`${pad(h)}:${pad(c.minutes)}:${pad(c.seconds)}`}</span>;
}

/** Boxed DAYS / HOUR / MIN / SEC tiles, as on the paper invitation. */
export function CountdownTiles({ to }: { to: string }) {
  const c = useCountdown(to);
  const cells: [string, number][] = [
    ["DAYS", c.days],
    ["HOUR", c.hours],
    ["MIN", c.minutes],
    ["SEC", c.seconds],
  ];
  return (
    <div className="flex items-center justify-center gap-2">
      {cells.map(([label, v], i) => (
        <div key={label} className="flex items-center gap-2">
          {i > 0 && <span className="text-mute">:</span>}
          <div className="w-14 rounded-lg bg-paper px-1 py-2 text-center">
            <div className="font-serif text-[10px] tracking-wider text-mute">{label}</div>
            <div className="font-serif text-2xl tabular-nums">{c.ready ? pad(v) : "--"}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
