import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { parseInstagramShortcode } from "./video-links";
import type { Reel } from "./managed-types";

type InstagramMedia = { permalink?: string; media_type?: string; media_url?: string; thumbnail_url?: string };
export function instagramPreviewsConfigured() {
  return Boolean(process.env.INSTAGRAM_USER_ID && process.env.INSTAGRAM_ACCESS_TOKEN);
}
export function instagramCdnUrl(value?: string): string | undefined {
  try {
    const url = new URL(value || "");
    if (url.protocol !== "https:" || url.username || url.password) return;
    if (!url.hostname.endsWith(".cdninstagram.com") && !url.hostname.endsWith(".fbcdn.net")) return;
    return url.href;
  } catch { return; }
}
async function recentInstagramMedia(): Promise<InstagramMedia[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  cacheTag("instagram-previews");
  const id = process.env.INSTAGRAM_USER_ID, token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!id || !/^\d+$/.test(id) || !token) return [];
  const media: InstagramMedia[] = [];
  let after: string | undefined;
  try {
    // Bounded requests to the account owner's API; never scrape public Instagram pages.
    for (let page = 0; page < 2; page++) {
      const url = new URL(`https://graph.instagram.com/v27.0/${id}/media`);
      url.searchParams.set("fields", "id,media_type,media_url,thumbnail_url,permalink");
      url.searchParams.set("limit", "50");
      if (after) url.searchParams.set("after", after);
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000), redirect: "error" });
      if (!response.ok) break;
      const result = await response.json() as { data?: InstagramMedia[]; paging?: { cursors?: { after?: string }; next?: string } };
      if (!Array.isArray(result.data)) break;
      media.push(...result.data);
      after = result.paging?.cursors?.after;
      if (!result.paging?.next || !after || after.length > 2048) break;
    }
  } catch { /* Expired tokens, unavailable media or rate limits leave functional Instagram links. */ }
  return media;
}
export async function reelsForDisplay(reels: Reel[]): Promise<Reel[]> {
  if (!reels.length) return reels;
  const media = await recentInstagramMedia();
  return reels.map(reel => {
    const match = media.find(item => parseInstagramShortcode(item.permalink || "") === reel.shortcode);
    return {
      ...reel,
      url: `https://www.instagram.com/reel/${reel.shortcode}/`,
      poster: instagramCdnUrl(match?.thumbnail_url) || (match?.media_type === "IMAGE" ? instagramCdnUrl(match.media_url) : undefined) || reel.poster,
      videoUrl: match?.media_type === "VIDEO" ? instagramCdnUrl(match.media_url) : undefined,
    };
  });
}
