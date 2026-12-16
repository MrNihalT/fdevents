import Image from "next/image";
import Link from "next/link";
import { FaqAccordion } from "@/components/faq-accordion";
import { getAllServices, getManagedContent } from "@/lib/content/managed";
import { InstagramReel } from "@/components/instagram-reel";
import { Hero } from "@/components/hero";
import { JsonLd, faqJsonLd } from "@/components/json-ld";
import { ServiceMarquee } from "@/components/marquee";
import {
  CountUp,
  ImageCurtain,
  Parallax,
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion";
import { Seal, SectionHeading } from "@/components/ornament";
import { ReviewCarousel } from "@/components/reviews";
import { ServiceCard } from "@/components/service-card";
import { WorkGrid } from "@/components/work-grid";
import { YouTubeLite } from "@/components/youtube";
import { site } from "@/config/site";
import { about } from "@/data/company";
import { locations } from "@/data/locations";
import { getService } from "@/data/services";
import { getGallery, getReviews, getVideos } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({
    title: "Event Management & Catering in Wayanad",
    description:
      "Plan your celebration with FD Events, a Wayanad event management and catering team. Weddings, décor and complete event services in Kerala. Get a quote.",
    path: "/",
    image: "/opengraph-image",
    imageAlt: "FD Events — event management and catering in Wayanad, Kerala",
    keywords: [
      "best event management in Wayanad",
      "best event management team in Wayanad",
      "best catering team in Wayanad",
      "best event management in Kerala",
      "wedding planners Wayanad",
    ],
  }),
  title: { absolute: "Event Management & Catering in Wayanad | FD Events" },
};

const homeFaqs = [
  {
    q: "How do I choose the best event management team in Wayanad?",
    a: "Look at the team's event portfolio, ask who coordinates the day, and compare what each quotation includes. FD Events brings creative concepts, a dedicated team, premium decorations and budget-friendly packages together from our Kalpetta base. Share your date, guest count and ideas so we can plan around your needs.",
  },
  {
    q: "Looking for the best catering team in Wayanad?",
    a: "Choose a catering team around your guests' tastes, dietary needs, service style and budget. Our in-house team arranges Kerala sadya, Malabar biryani, South Indian, North Indian and continental menus, with buffet, Islamic and dessert counters. Contact FD Events to discuss a menu and quotation for your celebration.",
  },
  {
    q: "Why choose FD Events as your event management team in Wayanad?",
    a: "We have planned weddings and events in Wayanad for years with our own in-house team — décor, catering, Islamic and buffet counters, mehandi, sound, cars, buses and security — so one call covers everything, and we know local venues, seasons and roads first-hand.",
  },
  {
    q: "What kinds of weddings and events do you plan?",
    a: "Every kind of celebration — engagements, mehandi nights, weddings, receptions, birthdays, house-warmings and corporate events. Each one is planned around your family's own traditions, menu, music and stage style, from the first function to the last.",
  },
  {
    q: "Do you only work in Wayanad?",
    a: "Wayanad is home, but we plan events across North Kerala — Kozhikode, Malappuram and Kannur — and destination weddings at Wayanad resorts for families from anywhere.",
  },
  {
    q: "How much does wedding event management cost in Wayanad?",
    a: "It depends on guest count, venue and the services you choose. Share your date, venue and guest list on WhatsApp and we send an itemised quotation, usually within a few hours — you can book the full event or a single service.",
  },
];

const featured = [
  "wedding-management",
  "catering",
  "stage-events",
  "islamic-counter",
  "mehandi",
  "premium-vehicles",
]
  .map(getService)
  .filter((s) => s !== undefined);

export default async function Home() {
  const [gallery, videos, reviews, allServices, managed] = await Promise.all([
    getGallery(),
    getVideos(),
    getReviews(),
    getAllServices(),
    getManagedContent(),
  ]);
  const film = videos[0];
  const stats = [
    { value: "Years", suffix: "", label: "Of event experience" },
    { value: allServices.length, suffix: "", label: "Services, one team" },
  ];

  return (
    <>
      <Hero
        key={managed.activePromotion?.id || "main"}
        promotion={managed.activePromotion}
      />
      <ServiceMarquee />

      {/* Introduction */}
      <section className="mx-auto grid max-w-[90rem] items-center gap-24 px-6 py-28 sm:px-8 lg:grid-cols-2 lg:py-40">
        <Reveal className="relative mx-auto w-full max-w-md pb-16 lg:max-w-lg">
          <Parallax offset={30} className="stamp w-[80%] -rotate-3">
            <ImageCurtain className="aspect-[4/5]">
              <Image
                src="/images/pexels-36740097.jpg"
                alt="Bride lifting her red dupatta at a wedding"
                fill
                quality={90}
                sizes="(min-width: 1024px) 34vw, 80vw"
                className="film object-cover"
              />
            </ImageCurtain>
          </Parallax>
          <Parallax
            offset={-50}
            className="stamp absolute! bottom-0 right-0 w-[52%] rotate-[4deg]"
          >
            <ImageCurtain className="aspect-square" delay={0.2}>
              <Image
                src="/images/pexels-29169318.jpg"
                alt="Bridal mehandi and gold bangles"
                fill
                quality={90}
                sizes="(min-width: 1024px) 22vw, 50vw"
                className="film object-cover"
              />
            </ImageCurtain>
          </Parallax>
          <Seal className="absolute -top-8 right-0 h-28 w-28 sm:-right-4 sm:h-36 sm:w-36" />
        </Reveal>

        <Reveal delay={0.15}>
          <p className="tag">Welcome to {site.name}</p>
          <h2 className="display mt-6 text-5xl text-ink sm:text-7xl">
            Event management with <em>Wayanad</em> warmth.
          </h2>
          <p className="mt-8 text-lg text-muted">{about.introduction}</p>
          <p className="mt-5 text-lg text-muted">{about.services}</p>
          <p className="mt-5 text-muted">
            Looking for the best event management in Wayanad for your
            celebration? Explore our{" "}
            <Link
              href="/event-management/wayanad"
              className="underline underline-offset-4"
            >
              Wayanad event planning services
            </Link>
            ,{" "}
            <Link
              href="/services/catering"
              className="underline underline-offset-4"
            >
              catering team and menus
            </Link>
            , and{" "}
            <Link
              href="/event-management"
              className="underline underline-offset-4"
            >
              event management across Kerala
            </Link>
            . We start with your ideas, traditions and budget.
          </p>

          <dl className="mt-12 grid grid-cols-2 border-y-[1.5px] border-ink">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`flex flex-col-reverse py-6 ${i ? "border-l border-dashed border-rule pl-5" : ""}`}
              >
                <dt className="mt-2 font-mono text-[0.7rem] uppercase leading-snug tracking-[0.1em] text-muted">
                  {s.label}
                </dt>
                <dd className="display text-4xl text-wine sm:text-6xl">
                  {typeof s.value === "number" ? (
                    <CountUp to={s.value} suffix={s.suffix} />
                  ) : (
                    s.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <Link href="/about" className="btn btn-outline mt-10">
            Read our story
          </Link>
        </Reveal>
      </section>

      {/* Services */}
      <section className="paper-section border-y-[1.5px] border-ink py-28 lg:py-36">
        <div className="mx-auto max-w-[90rem] px-6 sm:px-8">
          <Reveal>
            <SectionHeading
              tag="What we do"
              title={
                <>
                  Our signature <em>services</em>
                </>
              }
            >
              Book a complete celebration or only what you need — each service
              delivered by our own team.
            </SectionHeading>
          </Reveal>
          <Stagger className="grid gap-x-12 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((s, i) => (
              <StaggerItem key={s.slug}>
                <ServiceCard service={s} index={i} />
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-20 text-center">
            <Link href="/services" className="btn btn-wine">
              View all {allServices.length} services
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Selected work */}
      {gallery.length > 0 && (
        <section className="mx-auto max-w-[90rem] px-6 py-28 sm:px-8 lg:py-36">
          <Reveal className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-end">
            <SectionHeading
              tag="Selected work"
              title={
                <>
                  Moments we&apos;ve <em>crafted</em>
                </>
              }
              align="left"
            />
            <Link href="/albums" className="link-line mb-16 shrink-0 text-wine">
              Explore all albums
            </Link>
          </Reveal>
          <WorkGrid items={gallery} />
        </section>
      )}

      {/* Featured film */}
      {film && (
        <section className="wine-section relative overflow-hidden py-28 lg:py-36">
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <Reveal>
              <SectionHeading
                tag="Event films"
                title={
                  <>
                    Watch the <em>story</em> unfold
                  </>
                }
                light
              >
                {film.title}
              </SectionHeading>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="border-[1.5px] border-cream/80 p-2 shadow-[10px_10px_0_var(--color-mustard-soft)] sm:p-3">
                <YouTubeLite id={film.youtubeId} title={film.title} />
              </div>
            </Reveal>
            <Reveal className="mt-16 text-center">
              <Link href="/films" className="btn btn-cream">
                More event films
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* Areas + FAQ: the plain-language answers people (and Google) look for */}
      <section className="mx-auto grid max-w-[90rem] gap-20 px-6 py-28 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-36">
        <JsonLd data={faqJsonLd(homeFaqs)} />
        <Reveal>
          <p className="tag">Wayanad &amp; across Kerala</p>
          <h2 className="display mt-6 text-5xl text-ink sm:text-6xl">
            Kerala&apos;s celebrations, <em>rooted</em> in Wayanad.
          </h2>
          <p className="mt-8 text-lg text-muted">
            From intimate home weddings to grand receptions for thousands of
            guests, {site.name} plans weddings and events for every family — in
            Wayanad, Kozhikode, Malappuram, Kannur and beyond.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-x-8 border-t-[1.5px] border-ink sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {locations.map((l) => (
              <li key={l.slug} className="border-b border-dashed border-rule">
                <Link
                  href={`/event-management/${l.slug}`}
                  className="group flex items-center justify-between py-4 text-ink transition-colors hover:text-wine"
                >
                  <span className="display text-xl">{l.name}</span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-wine transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.15}>
          <FaqAccordion items={homeFaqs} />
        </Reveal>
      </section>

      {managed.reels.length > 0 && (
        <section className="paper-section py-24">
          <div className="mx-auto max-w-[90rem] px-6 sm:px-8">
            <SectionHeading
              tag="From our celebrations"
              title={
                <>
                  A closer look at <em>the moments</em>
                </>
              }
            />
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {managed.reels.slice(0, 3).map((reel) => (
                <Reveal key={reel.id}>
                  <InstagramReel reel={reel} />
                </Reveal>
              ))}
            </div>
            <Link href="/films" className="btn btn-outline mt-10">
              All event films
            </Link>
          </div>
        </section>
      )}

      {/* Client reviews */}
      {reviews.length > 0 && (
        <section className="paper-section py-28 lg:py-36">
          <div className="mx-auto max-w-[90rem] px-6 sm:px-8">
            <Reveal className="text-center">
              <p className="tag">Kind words from our families</p>
              <h2 className="sr-only">Client reviews</h2>
            </Reveal>
            <Reveal delay={0.1} className="mt-6">
              <ReviewCarousel reviews={reviews} />
            </Reveal>
            <Reveal className="mt-14 text-center">
              <Link href="/reviews" className="link-line text-wine">
                Read all reviews
              </Link>
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
