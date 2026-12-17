/** Accept canonical public reel/post links only; never accept pasted iframe HTML. */
export function parseInstagramShortcode(input: string): string | null {
  try {
    const url = new URL(input.trim());
    if (
      url.protocol !== "https:" ||
      !["instagram.com", "www.instagram.com"].includes(url.hostname)
    )
      return null;
    return (
      url.pathname.match(
        /^\/(?:reel|p|reels)\/([A-Za-z0-9_-]{5,64})(?:\/|$)/,
      )?.[1] ?? null
    );
  } catch {
    return null;
  }
}

/** Accept video URLs only; channels, playlists and arbitrary iframe HTML are rejected. */
export function parseYouTubeId(input: string): string | null {
  try {
    const url = new URL(input.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    let id: string | null = null;
    if (url.hostname === "youtu.be") {
      id = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1] ?? null;
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v") : url.pathname.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

import type { Reel, YouTubeReel } from "./managed-types";

/** Legacy Instagram entries stay in admin but never masquerade as YouTube videos. */
export function youtubeReelsForDisplay(reels: Reel[]): YouTubeReel[] {
  return reels.flatMap(reel => {
    const id = reel.youtubeId && /^[A-Za-z0-9_-]{11}$/.test(reel.youtubeId) ? reel.youtubeId : parseYouTubeId(reel.url || "");
    return id ? [{ ...reel, youtubeId: id, url: `https://www.youtube.com/watch?v=${id}` }] : [];
  });
}
