// Central business details. Change these once and the whole site (SEO tags,
// structured data, footer, WhatsApp links) updates.

export const site = {
  name: "FD Events",
  shortName: "FD Events",
  tagline: "Event planning and catering in Wayanad",
  description:
    "FD Events is Wayanad's full-service event management team — weddings, engagements & receptions across Kerala, with catering, stage décor, mehandi, sound, cars and buses.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fdevents.vercel.app").replace(/\/$/, ""),
  phone: "+91 85909 62100",
  phoneRaw: "+918590962100",
  secondaryPhone: "+91 97785 48881",
  secondaryPhoneRaw: "+919778548881",
  whatsapp: "918590962100",
  email: "fdevents100@gmail.com",
  address: {
    street: "", // Add the verified street address when confirmed.
    locality: "Kalpetta",
    region: "Kerala",
    district: "Wayanad",
    postalCode: "",
    country: "IN",
  },
  geo: { latitude: 11.6085, longitude: 76.0827 },
  areaServed: [
    "Wayanad",
    "Kalpetta",
    "Sulthan Bathery",
    "Mananthavady",
    "Meppadi",
    "Vythiri",
    "Panamaram",
    "Kozhikode",
    "Kannur",
    "Malappuram",
  ],
  hours: "Mo-Su 08:00-21:00",
  instagramHandle: "fd_events.in",
  // Add only verified business profile links.
  social: {
    instagram: "https://www.instagram.com/fd_events.in/",
  },
  defaultWhatsAppMessage:
    "Hello FD Events! I found you on your website and would like to enquire about an event. Please share the details.",
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/albums", label: "Albums" },
  { href: "/films", label: "Event Reels" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
] as const;
