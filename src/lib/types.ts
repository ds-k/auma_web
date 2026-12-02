export type EventType = "wedding" | "dol" | "birthday" | "workshop" | "reunion" | "party" | "other";

export type EventStatus = "draft" | "live" | "voting" | "closed";

export interface Prize {
  /** KRW. The host pays winners directly; GuestCut never holds prize money. */
  amount: number;
  /** e.g. "Best Cut" */
  title: string;
  /** Optional runner-up prizes, best first */
  extras?: { title: string; amount: number }[];
}

export interface VotingRules {
  heartsPerGuest: number;
  /** ISO time voting closes. Uploads are open until then too. */
  closesAt: string;
  /** Guests pick a shortlist; the host chooses the winner from it. */
  hostPicksFinal: boolean;
}

export interface GcEvent {
  id: string;
  slug: string;
  type: EventType;
  /** Main people of the event, e.g. the couple or the baby */
  hosts: string[];
  title: string;
  /** Overrides the event type's default script headline */
  scriptTitle?: string;
  startsAt: string;
  venue: string;
  coverUrl: string;
  prize: Prize;
  voting: VotingRules;
  status: EventStatus;
}

export interface Guest {
  id: string;
  nickname: string;
  joinedAt: string;
}

export interface Photo {
  id: string;
  guestId: string;
  nickname: string;
  url: string;
  width: number;
  height: number;
  createdAt: string;
  hearts: number;
  hidden?: boolean;
}
