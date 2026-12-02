"use client";

import { ArrowLeft, Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Photo } from "@/components/photo";
import { useEventStore } from "@/lib/event-store";

export default function MePage() {
  const { event, photos, me, ready, myHearts, heartsLeft, removeMyPhoto } = useEventStore();
  const router = useRouter();
  const base = `/e/${event.slug}`;
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !me) router.replace(`${base}/join?next=${encodeURIComponent(`${base}/me`)}`);
  }, [ready, me, base, router]);
  if (!me) return null;

  const ranked = [...photos].sort((a, b) => b.hearts - a.hearts);
  const mine = photos.filter((p) => p.guestId === me.id);
  const hearted = photos.filter((p) => myHearts.has(p.id));
  const best = mine.reduce<number | null>((r, p) => {
    const rank = ranked.findIndex((x) => x.id === p.id) + 1;
    return r === null || rank < r ? rank : r;
  }, null);

  return (
    <main className="mx-auto min-h-[100svh] max-w-xl px-5 pb-16 pt-[calc(env(safe-area-inset-top)+16px)]">
      <Link href={`${base}/gallery`} aria-label="갤러리로" className="grid h-11 w-11 place-items-center rounded-full bg-paper-2">
        <ArrowLeft size={18} />
      </Link>

      <div className="mt-6 flex items-center gap-4">
        <Avatar name={me.nickname} size={64} />
        <div>
          <h1 className="font-serif-kr text-2xl font-semibold">{me.nickname}</h1>
          <p className="text-sm text-mute">{event.title}</p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 overflow-hidden rounded-[22px] border border-line bg-paper-2 text-center">
        {[
          ["올린 사진", `${mine.length}장`],
          ["최고 순위", best ? `${best}위` : "-"],
          ["남은 하트", `${heartsLeft}개`],
        ].map(([k, v]) => (
          <div key={k} className="border-line py-4 [&:not(:first-child)]:border-l">
            <dt className="text-xs text-mute">{k}</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 text-sm font-medium">내가 올린 사진</h2>
      {mine.length === 0 ? (
        <Link href={`${base}/upload`} className="mt-3 flex h-28 items-center justify-center rounded-[22px] border border-dashed border-line text-sm text-mute">
          아직 올린 사진이 없어요. 첫 사진 올리기
        </Link>
      ) : (
        <ul className="mt-3 grid grid-cols-3 gap-1.5">
          {mine.map((p) => (
            <li key={p.id} className="relative overflow-hidden rounded-2xl">
              <Photo src={p.url} alt="내 사진" seed={p.id} className="aspect-square w-full object-cover" />
              <span className="glass-dark absolute bottom-1.5 left-1.5 rounded-full px-2 py-0.5 text-xs text-white">♥ {p.hearts}</span>
              {confirm === p.id ? (
                <button
                  onClick={() => removeMyPhoto(p.id)}
                  className="absolute inset-0 grid place-items-center bg-black/60 text-sm font-medium text-white"
                >
                  눌러서 삭제
                </button>
              ) : (
                <button
                  aria-label="삭제"
                  onClick={() => setConfirm(p.id)}
                  className="glass-dark absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full text-white"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 flex items-center gap-1.5 text-sm font-medium">
        <Heart size={14} className="fill-clay text-clay" /> 하트 준 사진 {hearted.length}/{event.voting.heartsPerGuest}
      </h2>
      <ul className="mt-3 grid grid-cols-3 gap-1.5">
        {hearted.map((p) => (
          <li key={p.id}>
            <Link href={`${base}/p/${p.id}`} className="block overflow-hidden rounded-2xl">
              <Photo src={p.url} alt={`${p.nickname}님의 사진`} seed={p.id} className="aspect-square w-full object-cover" />
            </Link>
          </li>
        ))}
        {Array.from({ length: heartsLeft }, (_, i) => (
          <li key={`empty-${i}`} className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line text-mute">
            <Heart size={18} />
          </li>
        ))}
      </ul>
    </main>
  );
}
