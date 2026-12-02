const HUES = ["#8d7f6c", "#6f7a6c", "#8a6f66", "#5f6b7a", "#7a6a85", "#9b7b4f", "#4f7a75"];

export function hueFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return HUES[h % HUES.length];
}

export function Avatar({ name, size = 44, ring }: { name: string; size?: number; ring?: boolean }) {
  const initial = name.replace(/^(신부|신랑|대학|회사|고딩|사촌)\S*\s*/, "").slice(0, 1) || name.slice(0, 1);
  return (
    <span
      aria-hidden
      className={`inline-grid shrink-0 place-items-center rounded-full font-medium text-white ${ring ? "ring-2 ring-white ring-offset-2 ring-offset-transparent" : ""}`}
      style={{ width: size, height: size, background: hueFor(name), fontSize: size * 0.4 }}
    >
      {initial}
    </span>
  );
}
