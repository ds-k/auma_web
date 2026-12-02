"use client";

import { ArrowRight, Camera, Heart, Images, Trophy } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Countdown, CountdownTiles } from "@/components/countdown";
import { Photo } from "@/components/photo";
import { BRAND, EVENT_TYPES, won } from "@/lib/config";
import { useEventStore } from "@/lib/event-store";

const TZ = "Asia/Seoul";

export default function EventCover() {
  const { event, photos, me } = useEventStore();
  const copy = EVENT_TYPES[event.type];
  const script = (event.scriptTitle ?? copy.script).split(" ");
  const start = new Date(event.startsAt);
  const base = `/e/${event.slug}`;
  const joinOr = (to: string) => (me ? to : `${base}/join?next=${encodeURIComponent(to)}`);
  const people = [...new Set(photos.map((p) => p.nickname))];
  const dateLabel = start.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long", timeZone: TZ });
  const timeLabel = start.toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit", timeZone: TZ });

  return (
    <main className="bg-paper">
      {/* Poster */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-night text-white">
        <Photo src={event.coverUrl} alt={event.title} seed={event.id} eager className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-black/5 to-black/75" />

        <header className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
          <span className="glass rounded-full px-4 py-1.5 font-serif text-[15px] font-semibold">{BRAND.name}</span>
          <Link href={`${base}/gallery`} className="glass flex items-center gap-2 rounded-full px-4 py-1.5 text-sm">
            <Images size={15} /> {photos.length}장
          </Link>
        </header>

        <h1
          className="pointer-events-none mt-6 px-6 font-script text-[clamp(64px,19vw,132px)] leading-[0.82] drop-shadow-[0_2px_18px_rgba(0,0,0,.25)] sm:px-12"
          aria-label={event.scriptTitle ?? copy.script}
        >
          {script.map((w, i) => (
            <span key={i} className="block" style={{ paddingLeft: `${(i % 3) * 0.5}em`, transform: `rotate(${-7 + i * 2}deg)` }}>
              {w}
            </span>
          ))}
        </h1>

        <div className="mt-auto space-y-5 px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] sm:px-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-serif-kr text-2xl font-semibold">
                {event.hosts.join(` ${copy.joiner} `)}
              </p>
              <p className="mt-1 text-sm text-white/80">
                {dateLabel} {timeLabel} · {event.venue}
              </p>
            </div>
          </div>

          <div className="glass rounded-[24px] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-serif text-sm italic text-white/80">{event.prize.title}</p>
                <p className="text-2xl font-bold tabular-nums">{won(event.prize.amount)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/75">투표 마감까지</p>
                <Countdown to={event.voting.closesAt} className="font-serif text-2xl font-semibold" />
              </div>
            </div>
            <p className="mt-2 text-[13px] leading-snug text-white/80">
              오늘 찍은 사진을 올려주세요. {copy.guestWord}들의 하트를 가장 많이 받은 사진에 상금을 드려요.
            </p>
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Link
              href={joinOr(`${base}/upload`)}
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-white font-medium text-ink transition active:scale-[.98]"
            >
              <Camera size={19} /> 사진 올리고 참여하기
            </Link>
            <Link
              href={`${base}/gallery`}
              aria-label="갤러리 보기"
              className="glass grid h-14 w-14 place-items-center rounded-full"
            >
              <Images size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-xl px-5 py-14 text-center">
        <span className="pill-label">HOW TO PLAY</span>
        <h2 className="mt-4 font-serif-kr text-2xl font-semibold leading-snug">
          오늘의 사진작가는
          <br />
          바로 {copy.guestWord} 여러분이에요
        </h2>
        <ol className="mt-8 grid gap-3 text-left">
          {[
            [Camera, "찍고 올리기", "가입 없이 닉네임만 정하고, 오늘 찍은 사진을 마음껏 올려주세요."],
            [Heart, `하트 ${event.voting.heartsPerGuest}개로 투표`, "마음에 드는 사진에 하트를 주세요. 내 사진에는 줄 수 없어요."],
            [Trophy, "베스트 컷 발표", event.voting.hostPicksFinal ? "하트 상위 3장 중에서 주인공이 최종 한 장을 골라요." : "하트를 가장 많이 받은 사진이 우승해요."],
          ].map(([Icon, title, body]) => {
            const I = Icon as typeof Camera;
            return (
              <li key={title as string} className="flex gap-4 rounded-[22px] bg-paper-2 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white">
                  <I size={18} />
                </span>
                <div>
                  <p className="font-medium">{title as string}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-mute">{body as string}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Prize */}
      <section className="bg-paper-2 px-5 py-14 text-center">
        <span className="pill-label">PRIZE</span>
        <p className="mt-5 font-script text-5xl">{event.prize.title}</p>
        <p className="mt-1 font-serif text-[64px] font-semibold leading-none tabular-nums">
          {event.prize.amount.toLocaleString("ko-KR")}
          <span className="ml-1 font-serif-kr text-2xl">원</span>
        </p>
        {event.prize.extras && (
          <ul className="mx-auto mt-6 max-w-xs divide-y divide-line border-y border-line text-sm">
            {event.prize.extras.map((x) => (
              <li key={x.title} className="flex justify-between py-2.5">
                <span className="font-serif text-base">{x.title}</span>
                <span className="tabular-nums">{won(x.amount)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mx-auto mt-8 max-w-sm">
          <p className="mb-3 text-sm text-mute">투표 마감까지</p>
          <CountdownTiles to={event.voting.closesAt} />
        </div>
        <p className="mx-auto mt-6 max-w-sm text-[13px] leading-relaxed text-mute">
          상금은 {event.hosts.join(", ")} 님이 우승자에게 직접 전달해요.
        </p>
      </section>

      {/* Latest photos */}
      <section className="mx-auto max-w-xl px-5 py-14">
        <div className="text-center">
          <span className="pill-label">GALLERY</span>
          <h2 className="mt-4 font-serif-kr text-2xl font-semibold">지금까지 올라온 사진</h2>
          <div className="mt-4 flex items-center justify-center">
            {people.slice(0, 6).map((n, i) => (
              <span key={n} className="-ml-2 first:ml-0" style={{ zIndex: 10 - i }}>
                <Avatar name={n} size={32} />
              </span>
            ))}
            <span className="ml-3 text-sm text-mute">{people.length}명 참여 중</span>
          </div>
        </div>
        <Link href={`${base}/gallery`} className="mt-6 grid grid-cols-3 gap-1.5 overflow-hidden rounded-[22px]">
          {photos.slice(0, 6).map((p, i) => (
            <Photo
              key={p.id}
              src={p.url}
              alt={`${p.nickname}님의 사진`}
              seed={p.id}
              className={`h-full w-full object-cover ${i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`}
            />
          ))}
        </Link>
        <Link
          href={`${base}/gallery`}
          className="mt-5 flex h-13 items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-medium text-white"
        >
          갤러리 전체 보기 <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="px-5 pb-[calc(env(safe-area-inset-bottom)+32px)] pt-4 text-center text-xs text-mute">
        <p className="font-serif text-base text-ink">{BRAND.name}</p>
        <p className="mt-1">{BRAND.tagline}</p>
      </footer>
    </main>
  );
}
