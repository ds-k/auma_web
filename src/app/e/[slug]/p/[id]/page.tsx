"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { HeartButton } from "@/components/heart-button";
import { Photo } from "@/components/photo";
import { useToast } from "@/components/toast";
import { useEventStore } from "@/lib/event-store";

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (m < 1) return "방금";
  if (m < 60) return `${m}분 전`;
  return `${Math.floor(m / 60)}시간 전`;
}

export default function PhotoViewer() {
  const { id } = useParams<{ id: string }>();
  const { event, photos, me } = useEventStore();
  const base = `/e/${event.slug}`;
  const ref = useRef<HTMLDivElement>(null);
  const start = Math.max(0, photos.findIndex((p) => p.id === id));
  const [cur, setCur] = useState(start);
  const toast = useToast();

  useLayoutEffect(() => {
    const el = ref.current?.children[start] as HTMLElement | undefined;
    el?.scrollIntoView({ inline: "center", block: "nearest" });
    // Only on first mount: later scrolls are the guest's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setCur(Number((e.target as HTMLElement).dataset.i))),
      { root, threshold: 0.6 },
    );
    [...root.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [photos.length]);

  useEffect(() => {
    const p = photos[cur];
    if (p) window.history.replaceState(null, "", `${base}/p/${p.id}`);
  }, [cur, photos, base]);

  const go = (d: number) => {
    const el = ref.current?.children[Math.max(0, Math.min(photos.length - 1, cur + d))] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const p = photos[cur];
  if (!photos.length) return null;
  const mine = p && me && p.guestId === me.id;

  return (
    <main className="fixed inset-0 flex flex-col bg-black text-white">
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top)+12px)]">
        <Link href={`${base}/gallery`} aria-label="닫기" className="glass-dark grid h-11 w-11 place-items-center rounded-full">
          <X size={18} />
        </Link>
        <span className="glass-dark rounded-full px-4 py-2 text-sm tabular-nums">
          {cur + 1} / {photos.length}
        </span>
      </header>

      <div ref={ref} className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto">
        {photos.map((ph, i) => (
          <div key={ph.id} data-i={i} className="grid h-full w-full shrink-0 snap-center place-items-center">
            <Photo
              src={ph.url}
              alt={`${ph.nickname}님의 사진`}
              seed={ph.id}
              eager={Math.abs(i - start) < 2}
              ratio={ph.width / ph.height}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ))}
      </div>

      <button onClick={() => go(-1)} aria-label="이전 사진" className="glass-dark absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full sm:grid">
        <ChevronLeft />
      </button>
      <button onClick={() => go(1)} aria-label="다음 사진" className="glass-dark absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full sm:grid">
        <ChevronRight />
      </button>

      {p && (
        <footer className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-16">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <Avatar name={p.nickname} size={44} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{p.nickname}</p>
              <p className="text-sm text-white/60">{ago(p.createdAt)}</p>
            </div>
            {mine ? (
              <span className="glass-dark rounded-full px-4 py-3 text-sm text-white/80">내 사진 · {p.hearts}♥</span>
            ) : (
              <HeartButton
                photoId={p.id}
                count={p.hearts}
                size="lg"
                onNoHearts={() => toast.show("하트를 모두 썼어요. 다른 하트를 취소하고 다시 줄 수 있어요.")}
              />
            )}
          </div>
        </footer>
      )}
      {toast.node}
    </main>
  );
}
