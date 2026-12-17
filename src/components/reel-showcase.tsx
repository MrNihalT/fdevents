"use client";

import { useRef, useState } from "react";
import type { YouTubeReel } from "@/lib/content/managed-types";
import { YouTubeReelCard } from "./youtube-reel";
import { InstagramIcon } from "./icons";
import { site } from "@/config/site";

export function ReelShowcase({ reels }: { reels: YouTubeReel[] }) {
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);
  if (!reels.length) return null;
  const move = (direction: number) => setCurrent(value => (value + direction + reels.length) % reels.length);
  return <div className="reel-showcase" role="region" aria-roledescription="carousel" aria-label="Event videos" onKeyDown={event => {
    if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
  }}>
    <div className="reel-stage" onTouchStart={event => { touchX.current = event.touches[0].clientX; }} onTouchEnd={event => {
      if (touchX.current === null) return;
      const distance = event.changedTouches[0].clientX - touchX.current;
      if (Math.abs(distance) > 55) move(distance < 0 ? 1 : -1);
      touchX.current = null;
    }}>
      {reels.map((reel, index) => {
        let offset = (index - current + reels.length) % reels.length;
        if (offset > reels.length / 2) offset -= reels.length;
        const visible = Math.abs(offset) <= 1;
        const active = offset === 0;
        return <div key={reel.id} className="reel-slide" data-active={active} aria-hidden={!active} style={{ transform: `translateX(calc(-50% + ${offset} * var(--reel-step))) scale(${active ? 1 : .82})`, opacity: visible ? active ? 1 : .7 : 0, zIndex: active ? 2 : 1, visibility: visible ? "visible" : "hidden" }}>
          {visible && <YouTubeReelCard key={`${reel.id}-${active}`} reel={reel} number={index + 1} active={active} />}
          {!active && <button type="button" className="absolute inset-0 cursor-pointer rounded-[1.75rem]" tabIndex={-1} aria-label={`Select reel ${index + 1}`} onClick={() => setCurrent(index)} />}
        </div>;
      })}
    </div>
    {reels.length > 1 && <div className="mt-6 flex items-center justify-center gap-6">
      <button type="button" onClick={() => move(-1)} aria-label="Previous reel" className="grid h-12 w-12 place-items-center rounded-full border border-rule text-2xl text-wine transition-colors hover:bg-parchment">‹</button>
      <p className="min-w-20 text-center text-sm tabular-nums text-muted" aria-live="polite" aria-atomic="true">{String(current + 1).padStart(2, "0")} / {String(reels.length).padStart(2, "0")}</p>
      <button type="button" onClick={() => move(1)} aria-label="Next reel" className="grid h-12 w-12 place-items-center rounded-full border border-rule text-2xl text-wine transition-colors hover:bg-parchment">›</button>
    </div>}
    <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="instagram-follow mx-auto mt-9 flex min-h-20 max-w-md items-center gap-4 rounded-full border border-rule bg-parchment px-5 py-4 text-ink transition-colors hover:bg-card sm:px-7" aria-label={`Follow @${site.instagramHandle} on Instagram (opens a new tab)`}>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-wine text-cream"><InstagramIcon className="h-6 w-6" /></span>
      <span className="min-w-0"><span className="block text-xs tracking-[0.1em] text-muted">FOLLOW US ON INSTAGRAM</span><span className="mt-1 block break-words text-lg font-medium">@{site.instagramHandle}</span></span>
      <span className="link-arrow ml-auto text-2xl text-wine" aria-hidden="true">→</span>
    </a>
  </div>;
}
