import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventProvider } from "@/lib/event-store";
import { getEvent } from "@/lib/mock";

type Props = { children: React.ReactNode; params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = getEvent((await params).slug);
  return event ? { title: event.title, openGraph: { images: [event.coverUrl] } } : {};
}

export default async function EventLayout({ children, params }: Props) {
  const event = getEvent((await params).slug);
  if (!event) notFound();
  return <EventProvider event={event}>{children}</EventProvider>;
}
