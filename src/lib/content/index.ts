import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { localProvider } from "./local";
import { supabaseProvider } from "./supabase";
import { optimizedImageUrl } from "@/lib/images";
import sampleReviews from "../../../content/reviews.json";
import referenceGallery from "../../../content/gallery.json";
import type { ContentProvider } from "./types";

export const usingSupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

/** Switches to Supabase automatically once its env vars are set. */
export const content: ContentProvider = usingSupabase ? supabaseProvider : localProvider;

export const GALLERY_TAG = "gallery";
export const REVIEWS_TAG = "reviews";

export async function getGallery() {
  "use cache";
  cacheLife("hours");
  cacheTag(GALLERY_TAG);
  const items = await content.listGallery();
  const references = new Set(referenceGallery.filter(item => item.isReference).map(item => item.imageUrl));
  return items.map(item => ({ ...item, imageUrl: optimizedImageUrl(item.imageUrl), isReference: references.has(item.imageUrl) || item.imageUrl.startsWith("/images/") }));
}

export async function getReviews() {
  "use cache";
  cacheLife("hours");
  cacheTag(REVIEWS_TAG);
  const { getManagedContent } = await import("./managed");
  const [reviews, managed] = await Promise.all([content.listReviews(), getManagedContent()]);
  const samples = new Set(sampleReviews.filter(review => review.id.startsWith("sample-")).map(review => review.quote));
  return [...managed.reviews, ...reviews.filter(review => !review.id.startsWith("sample-") && !samples.has(review.quote))];
}
