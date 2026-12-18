import Image from "next/image";
import Link from "next/link";
import type { Service } from "@/data/services";
export function ServiceCard({ service, sizes = "(min-width:640px) 45vw, 90vw" }: { service: Service; index?: number; sizes?: string }) {
  return <Link href={`/services/${service.slug}`} className="service-card group flex h-full w-full flex-col overflow-hidden rounded-xl border border-rule bg-card"><div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-parchment"><Image src={service.image} alt={service.imageAlt ?? service.title} fill style={{ objectPosition: service.imagePosition ?? "center" }} quality={75} sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transform-none" /></div><div className="flex flex-1 flex-col p-6 sm:p-7"><h3 className="display min-h-[2.5em] text-3xl text-ink">{service.name}</h3><p className="mt-3 text-base leading-relaxed text-muted">{service.excerpt}</p><span className="mt-auto inline-flex min-h-11 pt-5 items-center font-medium text-wine group-hover:underline">View service <span aria-hidden="true" className="link-arrow ml-2">→</span></span></div></Link>;
}
