"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { Promotion } from "@/lib/content/managed-types";
import { whatsappLink } from "@/lib/whatsapp";

/** A small, non-modal offer: never locks scrolling or hides the page behind a backdrop. */
export function SeasonalOffer({ promotion }: { promotion?: Promotion | null }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const excluded = pathname.startsWith("/admin") || pathname === "/write-review";
  const key = promotion ? `fd-offer-dismissed:${promotion.id}` : "";
  useEffect(() => {
    if (!promotion || excluded) return;
    try { if (sessionStorage.getItem(key)) return; } catch { /* Still allow dismissal when storage is disabled. */ }
    const timer = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(timer);
  }, [promotion, excluded, key]);
  useEffect(() => {
    if (!visible || excluded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setVisible(false);
      try { sessionStorage.setItem(key, "1"); } catch { /* Closing does not depend on storage. */ }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, excluded, key]);
  function dismiss() {
    setVisible(false);
    try { sessionStorage.setItem(key, "1"); } catch { /* No storage required to close. */ }
  }
  if (!promotion || !visible || excluded) return null;
  return (
    <aside aria-label="Seasonal offer" className="fixed bottom-4 left-4 right-4 z-[65] max-h-[55svh] overflow-y-auto rounded-xl border border-rule bg-card p-5 shadow-[0_16px_56px_rgba(39,35,31,.18)] sm:left-auto sm:right-6 sm:w-[390px] sm:p-6">
      <button type="button" onClick={dismiss} aria-label="Close seasonal offer" className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-full text-2xl text-muted hover:bg-parchment focus-visible:outline-2 focus-visible:outline-wine">×</button>
      <div className="grid grid-cols-[64px_1fr] items-start gap-4 pr-5">
        <div className="relative h-20 overflow-hidden rounded-md"><Image src={promotion.image} alt="" fill sizes="64px" quality={75} className="object-cover" /></div>
        <div><p className="text-sm font-medium text-wine">{promotion.season || "Seasonal offer"}</p><h2 className="display mt-1 text-2xl leading-tight text-ink">{promotion.heading}</h2></div>
      </div>
      <p className={`mt-4 text-base leading-relaxed text-muted ${expanded ? "" : "hidden sm:block"}`}>{expanded || promotion.details.length <= 150 ? promotion.details : `${promotion.details.slice(0,147).trimEnd()}…`}</p>
      {<button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)} className={`min-h-11 text-sm text-wine underline underline-offset-4 ${promotion.details.length <= 150 ? "sm:hidden" : ""}`}>{expanded ? "Less detail" : "View offer details"}</button>}
      <div className="mt-4 flex flex-wrap items-center gap-3"><a href={whatsappLink(`Hello FD Events! Please share the details and availability for ${promotion.heading}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-wine flex-1">Ask about this offer</a><button type="button" onClick={dismiss} className="min-h-11 px-2 text-sm text-muted underline underline-offset-4">Not now</button></div>
      {promotion.endsOn && <p className="mt-3 text-xs text-muted">Available until {new Date(`${promotion.endsOn}T12:00:00+05:30`).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Kolkata"})}. Ask our team for availability and terms.</p>}
    </aside>
  );
}
