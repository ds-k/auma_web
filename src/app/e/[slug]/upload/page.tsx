"use client";

import { ArrowLeft, Camera, Check, ImagePlus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useEventStore } from "@/lib/event-store";

const MAX_FILES = 30;

export default function UploadPage() {
  const { event, me, ready, upload } = useEventStore();
  const router = useRouter();
  const base = `/e/${event.slug}`;
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [finished, setFinished] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ready && !me) router.replace(`${base}/join?next=${encodeURIComponent(`${base}/upload`)}`);
  }, [ready, me, base, router]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const add = (list: FileList | null) => {
    if (!list) return;
    const imgs = [...list].filter((f) => f.type.startsWith("image/"));
    setFiles((prev) => [...prev, ...imgs].slice(0, MAX_FILES));
    setError(null);
  };

  const submit = async () => {
    setProgress({ done: 0, total: files.length });
    try {
      await upload(files, (done, total) => setProgress({ done, total }));
      setFinished(files.length);
      setFiles([]);
    } catch {
      setError("올리지 못한 사진이 있어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setProgress(null);
    }
  };

  if (finished) {
    return (
      <main className="flex min-h-[100svh] flex-col items-center justify-center bg-night px-6 text-center text-white">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-white text-ink">
          <Check size={34} />
        </span>
        <h1 className="mt-6 font-serif-kr text-3xl font-semibold">{finished}장 올렸어요</h1>
        <p className="mt-2 text-white/70">이제 갤러리에서 마음에 드는 사진에 하트를 주세요.</p>
        <div className="mt-10 grid w-full max-w-xs gap-2">
          <Link href={`${base}/gallery`} className="flex h-14 items-center justify-center rounded-full bg-white font-medium text-ink">
            갤러리 보기
          </Link>
          <button type="button" onClick={() => setFinished(0)} className="glass h-14 rounded-full">
            더 올리기
          </button>
        </div>
      </main>
    );
  }

  const busy = progress !== null;

  return (
    <main className="flex min-h-[100svh] flex-col bg-night text-white">
      <header className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <Link href={base} aria-label="뒤로" className="glass grid h-11 w-11 place-items-center rounded-full">
          <ArrowLeft size={18} />
        </Link>
        {me && <span className="glass rounded-full px-4 py-2 text-sm">{me.nickname}</span>}
      </header>

      <div className="px-5 pt-8">
        <h1 className="font-serif-kr text-[28px] font-semibold leading-tight">오늘의 한 컷을 올려주세요</h1>
        <p className="mt-2 text-sm text-white/60">한 번에 {MAX_FILES}장까지. 올리면서 자동으로 용량을 줄여요.</p>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => add(e.target.files)} />
      <input ref={albumRef} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />

      {files.length === 0 ? (
        <div className="mx-5 mt-8 grid flex-1 content-center gap-3 rounded-[32px] border border-dashed border-white/25 p-6 pb-8">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="flex h-36 flex-col items-center justify-center gap-3 rounded-[24px] bg-white text-ink transition active:scale-[.98]"
          >
            <Camera size={30} />
            <span className="font-medium">지금 찍기</span>
          </button>
          <button
            type="button"
            onClick={() => albumRef.current?.click()}
            className="glass flex h-24 items-center justify-center gap-3 rounded-[24px] transition active:scale-[.98]"
          >
            <ImagePlus size={22} />
            <span className="font-medium">앨범에서 고르기</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5 px-5 pb-36 pt-6">
          {previews.map((src, i) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              {!busy && (
                <button
                  type="button"
                  aria-label="빼기"
                  onClick={() => setFiles((f) => f.filter((_, j) => j !== i))}
                  className="glass-dark absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full"
                >
                  <X size={14} />
                </button>
              )}
              {busy && progress && i < progress.done && (
                <div className="absolute inset-0 grid place-items-center bg-black/40">
                  <Check size={22} />
                </div>
              )}
            </div>
          ))}
          {files.length < MAX_FILES && !busy && (
            <button
              type="button"
              onClick={() => albumRef.current?.click()}
              aria-label="더 고르기"
              className="grid aspect-square place-items-center rounded-2xl border border-dashed border-white/30 text-white/70"
            >
              <ImagePlus size={22} />
            </button>
          )}
        </div>
      )}

      {files.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/95 to-transparent px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-10">
          {error && <p className="mb-3 text-center text-sm text-[#f0a48a]">{error}</p>}
          <button
            type="button"
            disabled={busy}
            onClick={submit}
            className="relative h-14 w-full overflow-hidden rounded-full bg-white font-medium text-ink disabled:opacity-90"
          >
            {busy && progress && (
              <span
                className="absolute inset-y-0 left-0 bg-paper transition-[width]"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            )}
            <span className="relative">
              {busy && progress ? `올리는 중 ${progress.done}/${progress.total}` : `${files.length}장 올리기`}
            </span>
          </button>
        </div>
      )}
    </main>
  );
}
