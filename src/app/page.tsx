import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/hero";
import { FaqAccordion } from "@/components/faq-accordion";
import { JsonLd, faqJsonLd } from "@/components/json-ld";
import { ReelShowcase } from "@/components/reel-showcase";
import { youtubeReelsForDisplay } from "@/lib/content/video-links";
import { ServiceCard } from "@/components/service-card";
import { ReviewCard } from "@/components/reviews";
import { WorkGrid } from "@/components/work-grid";
import { getAllServices, getManagedContent } from "@/lib/content/managed";
import { getGallery, getReviews } from "@/lib/content";
import { homeFaqs } from "@/data/home-faqs";
import { workingProcess } from "@/data/company";
import { site } from "@/config/site";
import { photo } from "@/lib/images";
import { whatsappLink } from "@/lib/whatsapp";
import { pageMetadata } from "@/lib/seo";

export const metadata = { ...pageMetadata({ title: "Event Management & Catering in Wayanad", description: "Wayanad-based event management and catering team for weddings, receptions and parties in Wayanad, Kozhikode and North Kerala. Request a quotation from FD Events.", path: "/", image: "/opengraph-image", imageAlt: "FD Events — event management and catering in Wayanad" }), title: { absolute: "Event Management & Catering in Wayanad | FD Events" } };

export default async function Home() {
  const [gallery, reviews, services, managed] = await Promise.all([getGallery(), getReviews(), getAllServices(), getManagedContent()]);
  const featured = ["wedding-management", "catering", "stage-events", "birthday-parties"].flatMap(slug => services.filter(service => service.slug === slug));
  const homeServices = [...featured, ...services.filter(service => !featured.some(item => item.slug === service.slug))];
  const displayReels = youtubeReelsForDisplay(managed.reels);
  return <>
    <Hero key={managed.activePromotion?.id || "main"} promotion={managed.activePromotion} />
    <section className="border-b border-rule bg-card" aria-label="Contact FD Events"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-base"><p>Planning an event in Wayanad? Start with your date and guest count.</p><a href={`tel:${site.phoneRaw}`} className="inline-flex min-h-11 items-center font-semibold text-wine underline underline-offset-4">Call {site.phone}</a></div></section>
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-parchment"><Image src={photo("photo-1745573673043-43a4f3b91466")} alt="Floral wedding stage shown as a decoration reference" fill sizes="(min-width:1024px) 45vw, 90vw" quality={75} className="object-cover" /></div>
      <div><p className="tag">Based in Wayanad</p><h2 className="display mt-4 text-4xl text-ink sm:text-5xl">One team for the arrangements you need.</h2><p className="mt-6 text-lg text-muted">FD Events brings together wedding planning, catering, stage decoration and event-day arrangements. Book the full event or ask us about a single service.</p><p className="mt-4 text-muted">Tell us the date, venue, guest count and budget you have in mind. We’ll discuss what is available and what your quotation should include.</p><div className="mt-7 flex flex-wrap gap-5"><Link href="/about" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4">About our team</Link><Link href="/planning-guide" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4">Read the event planning guide →</Link></div></div>
    </section>
    <section className="paper-section py-16 sm:py-24" aria-labelledby="home-services-title">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 sm:mb-10">
          <div><p className="tag">Our services</p><h2 id="home-services-title" className="display mt-4 text-4xl sm:text-5xl">Start with what you need.</h2></div>
          <Link href="/services" className="btn btn-wine group w-full justify-between gap-5 sm:w-auto">
            <span>View all services <span className="ml-2 text-cream/70">({services.length})</span></span>
            <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full border border-cream/40 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none">→</span>
          </Link>
        </div>
        <p className="mb-4 flex items-center justify-between text-sm text-muted sm:hidden"><span>Swipe to explore all {services.length} services</span><span aria-hidden="true">← &nbsp; →</span></p>
        <ul className="home-service-track" aria-label="Browse all event services" tabIndex={0}>
          {homeServices.map((service, index) => <li key={service.slug} className={`home-service-slide${index >= featured.length ? " sm:hidden" : ""}`}><ServiceCard service={service} sizes="(min-width:640px) 45vw, (min-width:420px) 340px, 82vw" /></li>)}
        </ul>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24"><p className="tag">How to book</p><h2 className="display mt-4 text-4xl sm:text-5xl">A clear plan from the first conversation.</h2><ol className="mt-10 grid gap-8 md:grid-cols-3">{workingProcess.map((step,index) => <li key={step.title} className="border-t border-rule pt-6"><p className="text-sm font-semibold text-wine">0{index+1}</p><h3 className="display mt-3 text-2xl">{step.title}</h3><p className="mt-3 text-base text-muted">{step.text}</p></li>)}</ol><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wine mt-9">Ask for a quotation</a></section>
    {gallery.length > 0 && <section className="paper-section py-16 sm:py-24"><div className="mx-auto max-w-6xl px-6 sm:px-8"><p className="tag">Photo gallery</p><h2 className="display mt-4 text-4xl sm:text-5xl">Décor, food and event arrangements.</h2>{gallery.some(item => item.isReference) && <p className="mb-8 mt-4 max-w-2xl text-base text-muted">The gallery includes reference photographs for style and menu ideas. Ask our team for recent work relevant to your event.</p>}<WorkGrid items={gallery} /><Link href="/albums" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4 mt-6">View the gallery →</Link></div></section>}
    {displayReels.length > 0 && <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24"><p className="tag">From our events</p><h2 className="display mb-9 mt-4 text-4xl sm:text-5xl">Watch our event reels.</h2><ReelShowcase reels={displayReels} /><Link href="/films" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4 mt-6">All event reels →</Link></section>}
    {reviews.length > 0 && <section className="paper-section py-16 sm:py-24"><div className="mx-auto max-w-6xl px-6 sm:px-8"><p className="tag">Customer reviews</p><h2 className="display mb-9 mt-4 text-4xl sm:text-5xl">Feedback from our customers.</h2><div className="grid gap-7 md:grid-cols-3">{reviews.slice(0,3).map(review => <ReviewCard key={review.id} review={review} />)}</div><Link href="/reviews" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4 mt-6">Read all reviews →</Link></div></section>}
    <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:px-8 sm:py-24 lg:grid-cols-[.8fr_1.2fr]"><JsonLd data={faqJsonLd(homeFaqs)} /><div><p className="tag">Before you book</p><h2 className="display mt-4 text-4xl sm:text-5xl">Questions about your event?</h2><p className="mt-6 text-lg text-muted">We take enquiries across Wayanad and North Kerala. Confirm your venue and date with our team before making arrangements.</p><div className="mt-6 flex flex-wrap gap-5"><Link href="/event-management/wayanad" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4">Wayanad services</Link><Link href="/event-management/kozhikode" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4">Kozhikode event planning</Link><Link href="/services/catering" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4">Wedding and event catering</Link><Link href="/event-management" className="inline-flex min-h-11 items-center text-wine underline underline-offset-4">Other areas in Kerala</Link></div></div><FaqAccordion items={homeFaqs} /></section>
  </>;
}
