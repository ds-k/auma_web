"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Countdown } from "@/components/countdown";
import { Photo } from "@/components/photo";
import { won } from "@/lib/config";
import { useEventStore } from "@/lib/event-store";

export default function ResultsPage() {
  const { event, photos } = useEventStore();
  const base = `/e/${event.slug}`;
  const closed = event.status === "closed";
  const ranked = [...photos].sort((a, b) => b.hearts - a.hearts);
  const [first, ...rest] = ranked.slice(0, 3);
  const prizes = [event.prize.amount, ...(event.prize.extras ?? []).map((x) => x.amount)];
  const runnersUp = ranked.slice(3, 10);

  return (
    <main className="min-h-[100svh] bg-paper pb-16">
      <header className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <Link href={`${base}/gallery`} aria-label="갤러리로" className="grid h-11 w-11 place-items-center rounded-full bg-paper-2">
          <ArrowLeft size={18} />
        </Link>
        {!closed && (
          <span className="rounded-full bg-ink px-4 py-2 text-sm text-white">
            마감까지 <Countdown to={event.voting.closesAt} />
          </span>
        )}
      </header>

      <section className="px-5 pt-8 text-center">
        <span className="pill-label">{closed ? "WINNER" : "LIVE RANKING"}</span>
        <h1 className="mt-4 font-serif-kr text-[28px] font-semibold leading-tight">
          {closed ? "오늘의 베스트 컷" : "지금 1등은 이 사진이에요"}
        </h1>
        {!closed && event.voting.hostPicksFinal && (
          <p className="mx-auto mt-2 max-w-xs text-sm text-mute">마감 후 상위 3장 중에서 {event.hosts.join(", ")} 님이 최종 우승을 골라요.</p>
        )}
      </section>

      {first && (
        <section className="mx-auto mt-8 max-w-md px-5">
          <Link href={`${base}/p/${first.id}`} className="relative block overflow-hidden rounded-[32px] bg-night text-white">
            <Photo src={first.url} alt={`${first.nickname}님의 사진`} seed={first.id} eager className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
            <p className="absolute left-5 top-4 font-script text-5xl drop-shadow">{event.prize.title}</p>
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={first.nickname} size={44} />
                <div className="min-w-0">
                  <p className="truncate text-lg font-medium">{first.nickname}</p>
                  <p className="text-sm text-white/75">♥ {first.hearts}</p>
                </div>
              </div>
              <span className="glass shrink-0 rounded-full px-4 py-2 text-sm font-medium">{won(prizes[0])}</span>
            </div>
          </Link>
        </section>
      )}

      {rest.length > 0 && (
        <section className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-3 px-5">
          {rest.map((p, i) => (
            <Link key={p.id} href={`${base}/p/${p.id}`} className="relative overflow-hidden rounded-[24px] bg-night text-white">
              <Photo src={p.url} alt={`${p.nickname}님의 사진`} seed={p.id} className="aspect-square w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute left-3 top-2 font-serif text-3xl font-semibold">{i + 2}</span>
              <div className="absolute inset-x-3 bottom-3 text-sm">
                <p className="truncate font-medium">{p.nickname}</p>
                <p className="text-white/75">
                  ♥ {p.hearts}
                  {prizes[i + 1] ? ` · ${won(prizes[i + 1])}` : ""}
                </p>
              </div>
            </Link>
          ))}
        </section>
      )}

      {runnersUp.length > 0 && (
        <section className="mx-auto mt-10 max-w-md px-5">
          <h2 className="text-sm font-medium text-mute">그다음 순위</h2>
          <ol className="mt-2 divide-y divide-line border-y border-line">
            {runnersUp.map((p, i) => (
              <li key={p.id}>
                <Link href={`${base}/p/${p.id}`} className="flex items-center gap-3 py-2.5">
                  <span className="w-6 text-center font-serif text-xl tabular-nums">{i + 4}</span>
                  <Photo src={p.url} alt="" seed={p.id} className="h-12 w-12 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 truncate">{p.nickname}</span>
                  <span className="text-sm tabular-nums text-mute">♥ {p.hearts}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
