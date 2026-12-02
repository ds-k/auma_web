"use client";

import { ArrowLeft, GalleryVertical, Heart, LayoutGrid, Plus, Trophy, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Countdown } from "@/components/countdown";
import { HeartButton } from "@/components/heart-button";
import { Photo } from "@/components/photo";
import { useToast } from "@/components/toast";
import { useEventStore } from "@/lib/event-store";
import type { Photo as PhotoT } from "@/lib/types";

type View = "stack" | "grid";
type Sort = "new" | "top";

const VIEW_KEY = "gc:gallery-view";

export default function GalleryPage() {
  const { event, photos, me, heartsLeft } = useEventStore();
  const base = `/e/${event.slug}`;
  const [view, setView] = useState<View>("stack");
  const [sort, setSort] = useState<Sort>("new");
  const [who, setWho] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const toast = useToast();

  useEffect(() => {
    try {
      const v = localStorage.getItem(VIEW_KEY);
      if (v === "grid" || v === "stack") setView(v);
    } catch {}
  }, []);
  const pickView = (v: View) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  };

  const people = useMemo(() => {
    const m = new Map<string, number>();
    photos.forEach((p) => m.set(p.nickname, (m.get(p.nickname) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  }, [photos]);

  const list = useMemo(() => {
    const l = who ? photos.filter((p) => p.nickname === who) : photos;
    return sort === "top" ? [...l].sort((a, b) => b.hearts - a.hearts) : l;
  }, [photos, who, sort]);

  const backdrop = list[Math.min(active, list.length - 1)] ?? photos[0];
  const noHearts = () => toast.show("하트를 모두 썼어요. 다른 사진의 하트를 취소하면 다시 줄 수 있어요.");

  return (
    <main className="relative isolate min-h-[100svh] overflow-x-clip bg-night text-white">
      {/* Blurred backdrop from the photo in focus, like light bleeding off a print */}
      {backdrop && (
        <div aria-hidden className="fixed inset-0 -z-10">
          <Photo
            key={backdrop.id}
            src={backdrop.url}
            alt=""
            seed={backdrop.id}
            className="h-full w-full scale-125 object-cover opacity-70 blur-3xl transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-night/30 via-night/40 to-night/85" />
        </div>
      )}

      <header className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <Link href={base} aria-label="이벤트 홈" className="glass grid h-11 w-11 place-items-center rounded-full">
          <ArrowLeft size={18} />
        </Link>
        <div className="glass flex rounded-full p-1" role="tablist" aria-label="보기 방식">
          {(
            [
              ["grid", LayoutGrid, "모아 보기"],
              ["stack", GalleryVertical, "크게 보기"],
            ] as const
          ).map(([v, I, label]) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              aria-label={label}
              onClick={() => pickView(v)}
              className={`grid h-10 w-12 place-items-center rounded-full transition ${view === v ? "bg-white text-ink" : "text-white/80"}`}
            >
              <I size={18} />
            </button>
          ))}
        </div>
      </header>

      <div className="px-5 pt-6">
        <h1 className="font-serif text-[34px] font-semibold leading-[1.05] tracking-[-0.01em]">
          {who ? `${who}의 컷` : "Guest Cuts"}
        </h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70">
          <span>{list.length}장</span>
          <span>{people.length}명 참여</span>
          <span className="inline-flex items-center gap-1">
            마감 <Countdown to={event.voting.closesAt} />
          </span>
        </p>
        <div className="mt-4 flex gap-2">
          {(
            [
              ["new", "최신순"],
              ["top", "하트순"],
            ] as const
          ).map(([s, label]) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`h-9 rounded-full px-4 text-sm transition ${sort === s ? "bg-white text-ink" : "glass"}`}
            >
              {label}
            </button>
          ))}
          <Link href={`${base}/results`} className="glass ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm">
            <Trophy size={14} /> 순위
          </Link>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState base={base} />
      ) : view === "stack" ? (
        <StackView list={list} base={base} onActive={setActive} onNoHearts={noHearts} />
      ) : (
        <GridView list={list} base={base} onNoHearts={noHearts} />
      )}

      {/* Dock: upload + contributors filter */}
      <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(env(safe-area-inset-bottom)+14px)]">
        <div className="glass-dark mx-auto flex max-w-xl items-center gap-2 rounded-full p-2">
          <Link
            href={me ? `${base}/upload` : `${base}/join?next=${encodeURIComponent(`${base}/upload`)}`}
            aria-label="사진 올리기"
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-ink"
          >
            <Plus size={24} />
          </Link>
          <div className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
            <button
              onClick={() => setWho(null)}
              className={`flex shrink-0 flex-col items-center gap-0.5 rounded-full px-1 ${who === null ? "" : "opacity-60"}`}
            >
              <span className={`grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xs ${who === null ? "ring-2 ring-white" : ""}`}>
                전체
              </span>
            </button>
            {people.map((n) => (
              <button
                key={n}
                aria-label={`${n}의 사진만 보기`}
                aria-pressed={who === n}
                onClick={() => setWho(who === n ? null : n)}
                className={`shrink-0 rounded-full p-0.5 transition ${who && who !== n ? "opacity-50" : ""} ${who === n ? "ring-2 ring-white" : ""}`}
              >
                <Avatar name={n} size={40} />
              </button>
            ))}
          </div>
          {me ? (
            <Link
              href={`${base}/me`}
              className="flex h-14 shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-4 text-sm"
              aria-label={`남은 하트 ${heartsLeft}개, 내 사진`}
            >
              <Heart size={16} className={heartsLeft ? "fill-clay text-clay" : ""} />
              <span className="tabular-nums">{heartsLeft}</span>
            </Link>
          ) : (
            <Link href={`${base}/join?next=${encodeURIComponent(`${base}/gallery`)}`} aria-label="참여하기" className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/10">
              <User size={18} />
            </Link>
          )}
        </div>
      </nav>
      {toast.node}
    </main>
  );
}

function StackView({
  list,
  base,
  onActive,
  onNoHearts,
}: {
  list: PhotoT[];
  base: string;
  onActive: (i: number) => void;
  onNoHearts: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.i);
            setCur(i);
            onActive(i);
          }
        }
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [list, onActive]);

  useEffect(() => {
    ref.current?.scrollTo({ left: 0 });
    setCur(0);
  }, [list]);

  const go = (d: number) => {
    const el = ref.current?.querySelector<HTMLElement>(`[data-i="${Math.max(0, Math.min(list.length - 1, cur + d))}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <section
      className="pb-32 pt-5"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div
        ref={ref}
        tabIndex={0}
        aria-label="사진 넘겨보기"
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[12vw] outline-none sm:px-[calc(50vw-220px)]"
      >
        {list.map((p, i) => {
          const off = i - cur;
          return (
            <Link
              key={p.id}
              data-i={i}
              href={`${base}/p/${p.id}`}
              className="relative w-[min(76vw,440px,calc((100svh-360px)*0.8))] min-w-[220px] shrink-0 snap-center transition-transform duration-500 ease-out"
              style={{ transform: off === 0 ? "none" : `rotate(${off > 0 ? 4 : -4}deg) scale(.9)` }}
            >
              <div className="overflow-hidden rounded-[32px] shadow-[0_24px_60px_-20px_rgba(0,0,0,.6)]">
                <Photo src={p.url} alt={`${p.nickname}님의 사진`} seed={p.id} eager={i < 2} className="aspect-[4/5] w-full object-cover" />
              </div>
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                <span className="glass-dark inline-flex min-w-0 items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm">
                  <Avatar name={p.nickname} size={28} />
                  <span className="truncate">{p.nickname}</span>
                </span>
                <HeartButton photoId={p.id} count={p.hearts} onNoHearts={onNoHearts} />
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mx-auto mt-5 h-1 w-40 overflow-hidden rounded-full bg-white/20" aria-hidden>
        <div
          className="h-full rounded-full bg-white transition-[width] duration-300"
          style={{ width: `${((cur + 1) / list.length) * 100}%` }}
        />
      </div>
    </section>
  );
}

function GridView({ list, base, onNoHearts }: { list: PhotoT[]; base: string; onNoHearts: () => void }) {
  return (
    <section className="columns-2 gap-3 px-4 pb-32 pt-5 sm:columns-3 lg:columns-4">
      {list.map((p) => (
        <Link key={p.id} href={`${base}/p/${p.id}`} className="relative mb-3 block break-inside-avoid">
          <div className="overflow-hidden rounded-[24px] bg-white/5">
            <Photo
              src={p.url}
              alt={`${p.nickname}님의 사진`}
              seed={p.id}
              ratio={p.width / p.height}
              className="w-full object-cover"
            />
          </div>
          <div className="absolute right-2 top-2">
            <HeartButton photoId={p.id} count={p.hearts} size="sm" onNoHearts={onNoHearts} />
          </div>
          <p className="mt-1.5 truncate px-1 text-[13px] text-white/75">{p.nickname}</p>
        </Link>
      ))}
    </section>
  );
}

function EmptyState({ base }: { base: string }) {
  return (
    <div className="px-5 pt-16 text-center">
      <p className="font-script text-5xl">First cut?</p>
      <p className="mt-3 text-white/70">아직 사진이 없어요. 첫 사진의 주인공이 되어 주세요.</p>
      <Link href={`${base}/upload`} className="mt-6 inline-flex h-12 items-center rounded-full bg-white px-6 font-medium text-ink">
        사진 올리기
      </Link>
    </div>
  );
}
