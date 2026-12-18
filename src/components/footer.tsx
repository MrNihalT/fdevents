import Link from "next/link";
import { navLinks, site } from "@/config/site";
import { locations } from "@/data/locations";
import { getAllServices } from "@/lib/content/managed";
import { whatsappLink } from "@/lib/whatsapp";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { InstallApp } from "./pwa";
import { Logo } from "./logo";
import { SocialLinks } from "./social";

export async function Footer() {
  const services = await getAllServices();
  const { address } = site;
  return (
    <footer className="site-footer border-t border-rule bg-cream text-ink relative mt-auto overflow-hidden">
      {/* Closing call-to-action */}
      <div className="mx-auto grid max-w-[90rem] items-center gap-12 px-6 pb-20 pt-24 sm:px-8 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="tag">Let&apos;s celebrate together</p>
          <h2 className="display mt-6 max-w-4xl text-4xl text-ink sm:text-5xl">
            Tell us about <em>your event.</em>
          </h2>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wine">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={`tel:${site.phoneRaw}`} className="btn btn-outline">
              <PhoneIcon className="h-4 w-4" /> {site.phone}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[90rem] px-6 sm:px-8">
        <div className="grid gap-12 border-t border-rule py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_1.3fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-sm text-[0.95rem] text-muted">{site.description}</p>
            <div className="mt-8">
              <p className="label text-muted!">Follow our celebrations</p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <SocialLinks tone="dark" />
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-muted transition-colors hover:text-wine"
                >
                  @{site.instagramHandle}
                </a>
              </div>
            </div>
          </div>

          <FooterList title="Services">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="text-muted transition-colors hover:text-wine">
                  {s.name}
                </Link>
              </li>
            ))}
          </FooterList>

          <FooterList title="Explore">
            <li><Link href="/planning-guide" className="text-muted underline underline-offset-4">Event planning guide</Link></li>
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted transition-colors hover:text-wine">
                  {l.label}
                </Link>
              </li>
            ))}
          </FooterList>

          <address className="not-italic">
            <h3 className="tag">Contact</h3>
            <ul className="mt-6 space-y-4 text-[0.95rem] text-muted">
              <li className="flex gap-3">
                <PinIcon className="mt-1 h-4 w-4 shrink-0 text-wine" />
                <span>
                  {address.street && <>{address.street}, </>}{address.locality},<br />
                  {address.district}, {address.region} {address.postalCode}
                </span>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-1 h-4 w-4 shrink-0 text-wine" />
                <a href={`tel:${site.phoneRaw}`} className="hover:text-wine">
                  {site.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-1 h-4 w-4 shrink-0 text-wine" />
                <a href={`tel:${site.secondaryPhoneRaw}`} className="hover:text-wine">
                  {site.secondaryPhone}
                </a>
              </li>
              <li className="flex gap-3">
                <WhatsAppIcon className="mt-1 h-4 w-4 shrink-0 text-wine" />
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-wine">
                  WhatsApp {site.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <MailIcon className="mt-1 h-4 w-4 shrink-0 text-wine" />
                <a href={`mailto:${site.email}`} className="break-all hover:text-wine">
                  {site.email}
                </a>
              </li>
              <li className="flex gap-3">
                <ClockIcon className="mt-1 h-4 w-4 shrink-0 text-wine" />
                <span>Open every day · 8 AM – 9 PM</span>
              </li>
            </ul>
          </address>
        </div>

        <div className="pb-8"><InstallApp /></div>

        <nav aria-label="Areas we serve" className="border-t border-rule py-8">
          <p className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[0.95rem]">
            <Link href="/event-management" className="tag mr-2 hover:text-wine">
              Event management in
            </Link>
            {locations.map((l) => (
              <Link
                key={l.slug}
                href={`/event-management/${l.slug}`}
                className="text-muted transition-colors hover:text-wine"
              >
                {l.name}
              </Link>
            ))}
          </p>
        </nav>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-rule py-7 font-mono text-xs uppercase tracking-[0.12em] text-muted sm:flex-row">
          <p>
            © <CopyrightYear /> {site.name} · Wayanad, Kerala
          </p>
          <p>
            Developed by{" "}
            <a
              href="https://nihalt.in"
              target="_blank"
              rel="noopener"
              className="text-wine underline decoration-rule underline-offset-4 hover:text-wine"
            >
              nihalt.in
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="tag">{title}</h3>
      <ul className="mt-6 footer-links space-y-2.5 text-[0.95rem]">{children}</ul>
    </div>
  );
}

async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}
