import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { InstagramButton } from "./social";
import { JsonLd, breadcrumbJsonLd } from "./json-ld";
import { MaskReveal } from "./motion";

type Crumb = { name: string; path: string };

/** Full-bleed banner used at the top of inner pages, with breadcrumbs (+ breadcrumb structured data). */
export function PageHero({
  tag,
  title,
  image,
  imageAlt = "",
  imagePosition = "50% 50%",
  crumbs,
  children,
  showInstagramReels = false,
}: {
  tag: string;
  title: ReactNode;
  image: string;
  imageAlt?: string;
  imagePosition?: string;
  crumbs: Crumb[];
  children?: ReactNode;
  showInstagramReels?: boolean;
}) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section className="relative isolate flex min-h-[420px] items-end overflow-hidden bg-wine-deep pb-16 pt-40 text-cream sm:min-h-[480px] sm:pb-20">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <div className="absolute inset-0 -z-10">
        <Image
          src={image}
          alt={imageAlt}
          fill
          loading="eager"
          fetchPriority="high"
          quality={85}
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: imagePosition }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-wine-deep/90 via-wine-deep/35 to-wine-deep/25" />
      </div>
      <div className="on-dark mx-auto w-full max-w-[90rem] px-6 sm:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-cream/70">
            {trail.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i < trail.length - 1 ? (
                  <Link href={c.path} className="hover:text-mustard-soft">
                    {c.name}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-mustard-soft">
                    {c.name}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <p className="tag mt-10">{tag}</p>
        <h1
          className={`display mt-5 max-w-5xl ${
            typeof title === "string" && title.length > 40
              ? "text-[2.1rem] leading-[1.12] sm:text-6xl lg:text-7xl"
              : "text-4xl sm:text-5xl lg:text-6xl"
          }`}
        >
          <MaskReveal delay={0.15}>{title}</MaskReveal>
        </h1>
        {children && <div className="mt-6 max-w-2xl text-lg text-cream/80">{children}</div>}
        {showInstagramReels && (
          <div className="mt-5">
            <InstagramButton tone="light" reels showHandle />
          </div>
        )}
      </div>
    </section>
  );
}
