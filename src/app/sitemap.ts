import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { locations } from "@/data/locations";
import { getAllServices } from "@/lib/content/managed";
import { getGallery } from "@/lib/content";

const absolute = (url: string) => url.startsWith("/") ? `${site.url}${url}` : url;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [gallery, services] = await Promise.all([getGallery(), getAllServices()]);
  const dates = gallery.map(item => Date.parse(item.createdAt)).filter(Number.isFinite);
  const modified = dates.length ? new Date(Math.max(...dates)) : undefined;
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/services`, changeFrequency: "monthly", priority: .9 },
    { url: `${site.url}/albums`, changeFrequency: "weekly", priority: .8, lastModified: modified, ...(gallery.length ? { images: gallery.map(item => absolute(item.imageUrl)) } : {}) },
    { url: `${site.url}/films`, changeFrequency: "weekly", priority: .7 },
    { url: `${site.url}/reviews`, changeFrequency: "weekly", priority: .6 },
    { url: `${site.url}/about`, changeFrequency: "yearly", priority: .6 },
    { url: `${site.url}/contact`, changeFrequency: "yearly", priority: .8 },
    { url: `${site.url}/planning-guide`, changeFrequency: "monthly", priority: .8 },
    { url: `${site.url}/event-management`, changeFrequency: "monthly", priority: .9 },
    ...locations.map(location => ({ url: `${site.url}/event-management/${location.slug}`, changeFrequency: "monthly" as const, priority: .8, images: [absolute(location.image)] })),
    ...services.map(service => ({ url: `${site.url}/services/${service.slug}`, changeFrequency: "monthly" as const, priority: .8, images: [absolute(service.image)] })),
  ];
}
