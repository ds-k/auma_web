import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
      <p className="font-script text-6xl">Oops</p>
      <h1 className="mt-3 font-serif-kr text-xl font-semibold">찾는 행사가 없어요</h1>
      <p className="mt-2 text-sm text-mute">QR 코드나 링크를 다시 확인해 주세요.</p>
      <Link href="/" className="mt-8 rounded-full bg-ink px-6 py-3 text-sm text-white">
        처음으로
      </Link>
    </main>
  );
}
