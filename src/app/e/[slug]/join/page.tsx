"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Photo } from "@/components/photo";
import { EVENT_TYPES } from "@/lib/config";
import { useEventStore } from "@/lib/event-store";

function JoinForm() {
  const { event, me, ready, join } = useEventStore();
  const router = useRouter();
  const params = useSearchParams();
  const base = `/e/${event.slug}`;
  const next = params.get("next")?.startsWith(base) ? params.get("next")! : `${base}/upload`;
  const copy = EVENT_TYPES[event.type];
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    if (ready && me) router.replace(next);
  }, [ready, me, next, router]);

  const valid = name.trim().length >= 2 && name.trim().length <= 12 && agree;
  const examples = event.type === "wedding" ? ["신부친구 지은", "신랑 동기 민수", "회사 김대리"] : ["지은", "민수", "막내"];

  return (
    <main className="mx-auto flex min-h-[100svh] max-w-md flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-[calc(env(safe-area-inset-top)+16px)]">
      <Link href={base} aria-label="뒤로" className="grid h-11 w-11 place-items-center rounded-full bg-paper-2">
        <ArrowLeft size={18} />
      </Link>

      <div className="mt-8 text-center">
        <Photo src={event.coverUrl} alt="" seed={event.id} className="mx-auto h-24 w-24 rounded-full object-cover" />
        <p className="mt-4 text-sm text-mute">{event.hosts.join(` ${copy.joiner} `)}의 {copy.label}</p>
        <h1 className="mt-2 font-serif-kr text-[28px] font-semibold leading-tight">어떻게 불러드릴까요?</h1>
        <p className="mt-2 text-sm text-mute">사진 아래와 순위판에 이 이름이 보여요.</p>
      </div>

      <form
        className="mt-8 flex flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          join(name);
          router.replace(next);
        }}
      >
        <label htmlFor="nickname" className="sr-only">
          닉네임
        </label>
        <input
          id="nickname"
          autoFocus
          maxLength={12}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="닉네임 (2~12자)"
          className="h-14 w-full rounded-2xl border border-line bg-paper-2 px-5 text-base outline-none transition focus:border-ink"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {examples.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => setName(x)}
              className="rounded-full border border-line px-3.5 py-1.5 text-sm text-mute transition hover:border-ink hover:text-ink"
            >
              {x}
            </button>
          ))}
        </div>

        <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-2xl bg-paper-2 p-4 text-sm leading-relaxed">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-ink"
          />
          <span>
            올린 사진은 이 행사 참여자와 주최자에게만 공개되고, 행사 후 90일 뒤 삭제돼요. 사진 속 인물의 동의를 받았고,
            언제든 내 사진을 지울 수 있다는 데 동의해요.
          </span>
        </label>

        <button
          type="submit"
          disabled={!valid}
          className="mt-auto h-14 w-full rounded-full bg-ink font-medium text-white transition enabled:active:scale-[.98] disabled:opacity-30"
        >
          시작하기
        </button>
      </form>
    </main>
  );
}

export default function JoinPage() {
  return (
    <Suspense>
      <JoinForm />
    </Suspense>
  );
}
