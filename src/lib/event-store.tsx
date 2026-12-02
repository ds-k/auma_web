"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { blobToDataUrl, compressImage } from "./image";
import { DEMO_PHOTOS } from "./mock";
import type { GcEvent, Guest, Photo } from "./types";

/**
 * Guest-side state for one event.
 * Mock implementation backed by localStorage; plan phase 3 swaps the internals for
 * Supabase + R2 while keeping this hook's shape.
 */
export interface EventStore {
  ready: boolean;
  event: GcEvent;
  photos: Photo[];
  me: Guest | null;
  myHearts: Set<string>;
  heartsLeft: number;
  join(nickname: string): Guest;
  upload(files: File[], onProgress?: (done: number, total: number) => void): Promise<Photo[]>;
  toggleHeart(photoId: string): "added" | "removed" | "no-hearts-left";
  removeMyPhoto(photoId: string): void;
}

interface Persisted {
  me: Guest | null;
  myHearts: string[];
  myPhotos: Photo[];
}

const EMPTY: Persisted = { me: null, myHearts: [], myPhotos: [] };
const key = (slug: string) => `gc:event:${slug}`;

function load(slug: string): Persisted {
  try {
    const raw = localStorage.getItem(key(slug));
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function save(slug: string, data: Persisted) {
  try {
    localStorage.setItem(key(slug), JSON.stringify(data));
  } catch {
    // Quota exceeded or storage blocked: keep working in memory.
  }
}

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

const Ctx = createContext<EventStore | null>(null);

export function EventProvider({ event, children }: { event: GcEvent; children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Persisted>(EMPTY);

  useEffect(() => {
    setState(load(event.slug));
    setReady(true);
  }, [event.slug]);

  const commit = useCallback(
    (next: (s: Persisted) => Persisted) =>
      setState((prev) => {
        const s = next(prev);
        save(event.slug, s);
        return s;
      }),
    [event.slug],
  );

  const myHearts = useMemo(() => new Set(state.myHearts), [state.myHearts]);

  const photos = useMemo(() => {
    const seed = event.slug === "demo" ? DEMO_PHOTOS : [];
    return [...state.myPhotos, ...seed]
      .filter((p) => !p.hidden)
      .map((p) => (myHearts.has(p.id) ? { ...p, hearts: p.hearts + 1 } : p))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [event.slug, state.myPhotos, myHearts]);

  const join = useCallback(
    (nickname: string) => {
      const me: Guest = { id: uid("g"), nickname: nickname.trim(), joinedAt: new Date().toISOString() };
      commit((s) => ({ ...s, me }));
      return me;
    },
    [commit],
  );

  const upload = useCallback(
    async (files: File[], onProgress?: (done: number, total: number) => void) => {
      const me = state.me;
      if (!me) throw new Error("join first");
      const added: Photo[] = [];
      for (const [i, file] of files.entries()) {
        // Mock storage is localStorage, so keep these small. Real uploads use 1600px.
        const { blob, width, height } = await compressImage(file, 900, 0.72);
        added.push({
          id: uid("ph"),
          guestId: me.id,
          nickname: me.nickname,
          url: await blobToDataUrl(blob),
          width,
          height,
          hearts: 0,
          createdAt: new Date().toISOString(),
        });
        onProgress?.(i + 1, files.length);
      }
      commit((s) => ({ ...s, myPhotos: [...added, ...s.myPhotos] }));
      return added;
    },
    [commit, state.me],
  );

  const heartsLeft = event.voting.heartsPerGuest - state.myHearts.length;

  const toggleHeart = useCallback(
    (photoId: string): "added" | "removed" | "no-hearts-left" => {
      if (myHearts.has(photoId)) {
        commit((s) => ({ ...s, myHearts: s.myHearts.filter((id) => id !== photoId) }));
        return "removed";
      }
      if (heartsLeft <= 0) return "no-hearts-left";
      commit((s) => ({ ...s, myHearts: [...s.myHearts, photoId] }));
      return "added";
    },
    [commit, heartsLeft, myHearts],
  );

  const removeMyPhoto = useCallback(
    (photoId: string) =>
      commit((s) => ({
        ...s,
        myPhotos: s.myPhotos.filter((p) => p.id !== photoId),
        myHearts: s.myHearts.filter((id) => id !== photoId),
      })),
    [commit],
  );

  const value: EventStore = {
    ready,
    event,
    photos,
    me: state.me,
    myHearts,
    heartsLeft,
    join,
    upload,
    toggleHeart,
    removeMyPhoto,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEventStore(): EventStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEventStore must be used inside <EventProvider>");
  return v;
}
