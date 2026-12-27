import type { Service } from "@/data/services";

export type Promotion = {
  id: string;
  heading: string;
  details: string;
  season: string;
  image: string;
  enabled: boolean;
  startsOn: string;
  endsOn: string;
};
export type ManagedService = Service & { id: string };
export type Reel = {
  id: string;
  title?: string; // Legacy data only; no longer requested or displayed.
  shortcode?: string; // Preserved legacy Instagram data.
  youtubeId?: string;
  url?: string;
  description?: string; // Legacy data only.
  poster?: string;
};
export type YouTubeReel = Reel & { youtubeId: string };
export type GuestReview = {
  id: string;
  name: string;
  event: string;
  rating: number;
  quote: string;
  createdAt: string;
  status: "pending" | "approved";
};
export type ReviewEditor = {
  name: string;
  event: string;
  review: Pick<GuestReview, "quote" | "rating" | "status"> | null;
};
export type Invitation = {
  id: string;
  name: string;
  event: string;
  codeHash: string;
  expiresAt: string;
  reusable?: boolean;
  usedAt?: string;
  revoked?: boolean;
};
export type Entry = {
  id: string;
  kind: "promotion" | "service" | "reel" | "guest-review";
  payload: Promotion | ManagedService | Reel | GuestReview;
  created_at: string;
};
