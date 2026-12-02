"use client";

import { useCallback, useRef, useState } from "react";

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(null), 2200);
  }, []);
  const node = (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+104px)] z-50 flex justify-center px-4 transition ${msg ? "opacity-100" : "translate-y-2 opacity-0"}`}
    >
      {msg && <div className="glass-dark rounded-full px-5 py-2.5 text-sm text-white">{msg}</div>}
    </div>
  );
  return { show, node };
}
