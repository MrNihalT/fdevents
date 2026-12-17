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
  shortcode: string;
  url?: string;
  description?: string; // Legacy data only.
  videoUrl?: string; // Short-lived URL returned by the connected account API.
  poster?: string;
};
export type GuestReview = {
  id: string;
  name: string;
  event: string;
  rating: number;
  quote: string;
  createdAt: string;
  status: "pending" | "approved";
};
export type Invitation = {
  id: string;
  name: string;
  event: string;
  codeHash: string;
  expiresAt: string;
  usedAt?: string;
  revoked?: boolean;
};
export type Entry = {
  id: string;
  kind: "promotion" | "service" | "reel" | "guest-review";
  payload: Promotion | ManagedService | Reel | GuestReview;
  created_at: string;
};
