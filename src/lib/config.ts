import type { EventType } from "./types";

/** Single place for the product name so a rename is one edit. */
export const BRAND = {
  name: "GuestCut",
  short: "GC",
  tagline: "모두가 찍고, 함께 고르는 단 하나의 컷",
} as const;

interface EventTypeCopy {
  label: string;
  /** Script headline on the cover poster */
  script: string;
  /** What we call the attendees */
  guestWord: string;
  /** Joiner between host names */
  joiner: string;
}

export const EVENT_TYPES: Record<EventType, EventTypeCopy> = {
  wedding: { label: "결혼식", script: "We are getting married!", guestWord: "하객", joiner: "♥" },
  dol: { label: "돌잔치", script: "Happy first birthday", guestWord: "손님", joiner: "&" },
  birthday: { label: "생일", script: "Happy birthday", guestWord: "친구", joiner: "&" },
  workshop: { label: "워크숍", script: "Team moments", guestWord: "동료", joiner: "·" },
  reunion: { label: "동창회", script: "Good old days", guestWord: "동창", joiner: "·" },
  party: { label: "파티", script: "Tonight we celebrate", guestWord: "게스트", joiner: "&" },
  other: { label: "행사", script: "Our moments", guestWord: "참여자", joiner: "·" },
};

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
