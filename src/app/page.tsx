import Link from "next/link";
import { BRAND } from "@/lib/config";

// Temporary home until the real landing page (plan phase 6).
export default function Home() {
  return (
    <main className="mx-auto flex min-h-[100svh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <span className="pill-label">EVERY GUEST, ONE ALBUM</span>
      <h1 className="mt-5 font-serif text-6xl font-semibold tracking-[-0.02em]">{BRAND.name}</h1>
      <p className="mt-2 font-script text-4xl text-mute">best cut wins</p>
      <p className="mt-6 text-mute">{BRAND.tagline}</p>
      <Link href="/e/demo" className="mt-10 rounded-full bg-ink px-7 py-4 font-medium text-white">
        데모 이벤트 보기
      </Link>
    </main>
  );
}
