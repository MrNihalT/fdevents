import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/enquiry-form";
import { PhoneIcon, ServiceIcon, WhatsAppIcon } from "@/components/icons";
import { FaqAccordion } from "@/components/faq-accordion";
import { JsonLd, serviceJsonLd, faqJsonLd } from "@/components/json-ld";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Seal, SectionHeading } from "@/components/ornament";
import { PageHero } from "@/components/page-hero";
import { ServiceCard } from "@/components/service-card";
import { site } from "@/config/site";
import { services as defaultServices } from "@/data/services";
import { getAllServices } from "@/lib/content/managed";
import { pageMetadata } from "@/lib/seo";
import { serviceEnquiryMessage, whatsappLink } from "@/lib/whatsapp";

// Every slug is prerendered below, so navigations get static HTML; skip the
// dev-only "params outside <Suspense>" instant-navigation check.
export const instant = false;

export function generateStaticParams() {
  return defaultServices.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const services = await getAllServices();
  const service = services.find(s => s.slug === slug);
  if (!service) return {};
  return pageMetadata({
    title: service.slug === "catering" ? "Catering Team in Wayanad & Kozhikode" : `${service.name} in Wayanad, Kerala`,
    description: service.slug === "catering"
      ? "Wedding and event catering in Wayanad and Kozhikode: Kerala sadya, Malabar biryani, Arabian counters and desserts. Ask FD Events for a menu and quotation."
      : `${service.excerpt} Free quotes from ${site.name}, Wayanad.`,
    path: `/services/${service.slug}`,
    image: service.image,
    imageAlt: service.imageAlt ?? service.title,
    keywords: service.keywords,
  });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const services = await getAllServices();
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();

  const related = services.filter(s => s.slug !== slug).slice(0, 3);
  const enquireLink = whatsappLink(serviceEnquiryMessage(service.name));

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <PageHero showInstagramReels
        tag={service.name}
        title={service.title}
        image={service.image}
        imageAlt={service.imageAlt ?? service.title}
        crumbs={[
          { name: "Services", path: "/services" },
          { name: service.name, path: `/services/${service.slug}` },
        ]}
      />

      <section className="mx-auto grid max-w-[90rem] items-center gap-20 px-6 py-28 sm:px-8 lg:grid-cols-2 lg:py-36">
        <Reveal className="relative mx-auto w-full max-w-md">
          <div className="stamp -rotate-2">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={service.image}
                alt={service.imageAlt ?? service.title}
                fill
                quality={85}
                sizes="(min-width: 1024px) 35vw, 90vw"
                className="film object-cover"
              />
            </div>
          </div>
          <Seal className="absolute -bottom-10 -right-6 h-32 w-32" />
          {service.imageIsIllustration && <p className="mt-6 text-sm text-muted">AI-generated service illustration; not a photograph of FD Events work.</p>}
        </Reveal>
        <Reveal delay={0.15}>
          <span className="grid h-16 w-16 place-items-center rounded-full border-[1.5px] border-ink bg-card text-wine">
            <ServiceIcon name={service.icon} className="h-8 w-8" />
          </span>
          <h2 className="display mt-8 text-3xl leading-tight text-ink sm:text-4xl">{service.excerpt}</h2>
          {service.description.map((p) => (
            <p key={p.slice(0, 24)} className="mt-6 text-muted">
              {p}
            </p>
          ))}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <a href={enquireLink} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              <WhatsAppIcon className="h-4 w-4" /> Enquire on WhatsApp
            </a>
            <a href={`tel:${site.phoneRaw}`} className="btn btn-outline">
              <PhoneIcon className="h-4 w-4" /> Call now
            </a>
          </div>
        </Reveal>
      </section>

      {service.slug === "catering" && <section className="mx-auto max-w-6xl border-t border-rule px-6 py-16 sm:px-8">
        <p className="tag">Menus and service</p>
        <h2 className="display mt-4 text-3xl sm:text-4xl">Catering for weddings and events across North Kerala</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div><h3 className="display text-2xl">Wayanad weddings and family functions</h3><p className="mt-3 text-muted">For events in Kalpetta, Sulthan Bathery, Mananthavady and Vythiri, start with the guest count and venue facilities. Discuss banana-leaf sadya, biryani or a buffet, then agree on preparation space, serving times, drinking water and the staff needed for each sitting.</p><Link href="/event-management/wayanad" className="mt-4 inline-flex min-h-11 items-center text-wine underline underline-offset-4">Event planning in Wayanad →</Link></div>
          <div><h3 className="display text-2xl">Kozhikode and Calicut celebrations</h3><p className="mt-3 text-muted">Share your hall or home venue in Kozhikode, the preferred menu and the arrival times of your guests. Ask about Malabar biryani, mandhi, Arabian food counters and desserts, with travel, kitchen access and equipment included in the planning discussion.</p><Link href="/event-management/kozhikode" className="mt-4 inline-flex min-h-11 items-center text-wine underline underline-offset-4">Event planning in Kozhikode →</Link></div>
        </div>
        <h3 className="display mt-9 text-2xl">What your catering quotation should cover</h3><p className="mt-3 max-w-4xl text-muted">Confirm the final menu, portions and guest count; vegetarian options and allergies; live counters and serving staff; crockery, tables and equipment; setup and cleanup; travel charges, taxes and payment terms. Availability and the final price depend on your date, venue and agreed requirements.</p>
      </section>}

      {service.features.length > 0 && <section className="wine-section py-28">
        <div className="mx-auto max-w-6xl px-6 sm:px-8">
          <Reveal>
            <SectionHeading tag="What's included" title={<>The <em>details</em></>} light />
          </Reveal>
          <Stagger className="grid gap-px overflow-hidden border-[1.5px] border-cream/30 bg-cream/20 sm:grid-cols-2 lg:grid-cols-3">
            {service.features.map((f, i) => (
              <StaggerItem key={f} className="bg-wine-deep/90 p-8">
                <p className="font-mono text-xs text-mustard-soft">Nº {String(i + 1).padStart(2, "0")}</p>
                <p className="display mt-2 text-2xl text-cream">{f}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>}

      <section className="paper-section py-28">
        <div className="mx-auto grid max-w-[90rem] gap-16 px-6 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="tag">Free quotation</p>
            <h2 className="display mt-6 text-5xl">
              Book {service.name.toLowerCase()} in <em>Wayanad</em>
            </h2>
            <p className="mt-6 text-muted">
              Serving {site.areaServed.slice(0, 6).join(", ")} and nearby. Share your date and guest count and we
              will reply on WhatsApp — usually within a few hours.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <EnquiryForm defaultService={service.name} serviceOptions={services.map(({ name, slug }) => ({ name, slug }))} />
          </Reveal>
        </div>
      </section>

      {service.faqs && (
        <section className="mx-auto max-w-4xl px-6 py-24 sm:px-8">
          <JsonLd data={faqJsonLd(service.faqs)} />
          <SectionHeading tag="Catering questions" title={<>Plan your <em>menu</em></>} />
          <FaqAccordion items={service.faqs} />
        </section>
      )}

      <section className="mx-auto max-w-[90rem] px-6 py-28 sm:px-8">
        <SectionHeading tag="You may also like" title={<>Other <em>services</em></>} />
        <Stagger className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((s) => (
            <StaggerItem key={s.slug}>
              <ServiceCard service={s} index={services.indexOf(s)} />
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-16 text-center">
          <Link href="/services" className="btn btn-outline">
            All services
          </Link>
        </div>
      </section>
    </>
  );
}
