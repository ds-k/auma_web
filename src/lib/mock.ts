import type { GcEvent, Photo } from "./types";

/**
 * Sample data used until the backend lands (plan phase 3).
 * Photos point at Unsplash; <Photo> falls back to a tinted placeholder if one fails to load.
 */
const u = (id: string, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

const HOUR = 3_600_000;

export const DEMO_EVENT: GcEvent = {
  id: "evt_demo",
  slug: "demo",
  type: "wedding",
  hosts: ["이성훈", "김채연"],
  title: "성훈 ♥ 채연 결혼합니다",
  // Demo is always "happening now": started on the hour, two hours ago.
  startsAt: new Date(Math.floor(Date.now() / HOUR) * HOUR - 2 * HOUR).toISOString(),
  venue: "보테가 마지오 로스타뇨홀 2층",
  coverUrl: u("photo-1519741497674-611481863552", 1600),
  prize: {
    title: "Best Cut",
    amount: 100_000,
    extras: [
      { title: "2nd Cut", amount: 50_000 },
      { title: "3rd Cut", amount: 30_000 },
    ],
  },
  voting: {
    heartsPerGuest: 3,
    closesAt: new Date(Date.now() + 22 * HOUR).toISOString(),
    hostPicksFinal: true,
  },
  status: "live",
};

const seed: [string, string, number, number, number][] = [
  // [unsplash id, nickname, width, height, hearts]
  ["photo-1511285560929-80b456fea0bc", "신부친구 지은", 900, 1200, 24],
  ["photo-1465495976277-4387d4b0b4c6", "민수", 1200, 800, 17],
  ["photo-1522673607200-164d1b6ce486", "대학동기 현우", 900, 1300, 31],
  ["photo-1460978812857-470ed1c77af0", "사촌 예린", 1200, 800, 9],
  ["photo-1529634806980-85c3dd6d34ac", "회사 김대리", 900, 1200, 12],
  ["photo-1532712938310-34cb3982ef74", "지은", 900, 1200, 6],
  ["photo-1515934751635-c81c6bc9a2d8", "고딩친구 수빈", 900, 1250, 19],
  ["photo-1591604466107-ec97de577aff", "민수", 1200, 900, 4],
  ["photo-1519225421980-715cb0215aed", "신랑친구 태호", 900, 1200, 14],
  ["photo-1606800052052-a08af7148866", "예린", 900, 1200, 8],
  ["photo-1583939003579-730e3918a45a", "수빈", 1200, 850, 3],
  ["photo-1537633552985-df8429e8048b", "이모", 900, 1200, 11],
];

export const DEMO_PHOTOS: Photo[] = seed.map(([id, nickname, width, height, hearts], i) => ({
  id: `ph_seed_${i}`,
  guestId: `g_seed_${nickname}`,
  nickname,
  url: u(id, width > height ? 1400 : 1000),
  width,
  height,
  hearts,
  createdAt: new Date(Date.now() - (seed.length - i) * 7 * 60_000).toISOString(),
}));

export function getEvent(slug: string): GcEvent | null {
  return slug === DEMO_EVENT.slug ? DEMO_EVENT : null;
}
