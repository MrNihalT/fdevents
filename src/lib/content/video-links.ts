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
