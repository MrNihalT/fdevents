import imageAssets from "@/data/image-assets.json";
const optimized = new Set(imageAssets);
/** Preserve originals and use measured, smaller derivatives wherever available. */
export const photo = (id: string) => optimized.has(id) ? `/images/optimized/${id}.webp` : `/images/${id}.jpg`;
export function optimizedImageUrl(url: string) {
  const match = url.match(/^\/images\/([^/]+)\.jpe?g$/i);
  return match ? photo(match[1]) : url;
}
