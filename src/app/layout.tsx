import type { Metadata, Viewport } from "next";
import { Cormorant } from "next/font/google";
import { SeasonalOffer } from "@/components/seasonal-offer";
import { getManagedContent } from "@/lib/content/managed";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd, siteJsonLd } from "@/components/json-ld";
import { MotionProvider } from "@/components/motion";
import { PwaRegistration } from "@/components/pwa";
import { WhatsAppFloat } from "@/components/whatsapp";
import { site } from "@/config/site";
import "./globals.css";

const cormorant = Cormorant({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `Event Management & Catering in Wayanad | ${site.name}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: site.shortName, statusBarStyle: "default" },
  keywords: [
    "best event management in Wayanad",
    "best event management team in Wayanad",
    "best catering team in Wayanad",
    "best event management in Kerala",
    "best event management company in Kerala",
    "event management Kerala",
    "wedding planners Kerala",
    "Malabar wedding planners",
    "wedding planners Kozhikode",
    "event management Malappuram",
    "event management Wayanad",
    "wedding planners Wayanad",
    "event management Kalpetta",
    "catering Wayanad",
    "wedding catering Kerala",
    "stage decoration Wayanad",
    "islamic counter",
    "buffet counter",
    "mehandi artist Wayanad",
    "song team Wayanad",
    "sound system rental Wayanad",
    "wedding car rental Wayanad",
    "bus rental Wayanad",
    "event security Kerala",
    "destination wedding Wayanad",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: site.name,
    title: `${site.name} — Event Management & Wedding Planners in Wayanad, Kerala`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — Event Management & Wedding Planners in Wayanad, Kerala`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION && {
      other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION },
    }),
  },
  formatDetection: { telephone: true, email: true, address: true },
  category: "Event Management",
  other: {
    "geo.region": "IN-KL",
    "geo.placename": "Wayanad, Kerala",
  },
};

export const viewport: Viewport = {
  themeColor: "#66503d",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { activePromotion } = await getManagedContent();
  return (
    <html lang="en-IN" className={`${cormorant.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only z-[120] bg-wine px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <JsonLd data={siteJsonLd()} />
        <PwaRegistration />
        <MotionProvider>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <WhatsAppFloat />
          <SeasonalOffer key={activePromotion?.id || "none"} promotion={activePromotion} />
        </MotionProvider>
      </body>
    </html>
  );
}
