"use client";

import { useRef, useState } from "react";
import type { Reel } from "@/lib/content/managed-types";
import { InstagramReel } from "./instagram-reel";

export function ReelShowcase({ reels }: { reels: Reel[] }) {
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);
  if (!reels.length) return null;
  const move = (direction: number) => setCurrent(value => (value + direction + reels.length) % reels.length);
  return <div className="reel-showcase" role="region" aria-roledescription="carousel" aria-label="Event reels" onKeyDown={event => {
    if (event.target instanceof HTMLVideoElement) return;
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
          {visible && <InstagramReel reel={reel} number={index + 1} active={active} />}
          {!active && <button type="button" className="absolute inset-0 cursor-pointer rounded-[1.75rem]" tabIndex={-1} aria-label={`Select reel ${index + 1}`} onClick={() => setCurrent(index)} />}
        </div>;
      })}
    </div>
    {reels.length > 1 && <div className="mt-6 flex items-center justify-center gap-6">
      <button type="button" onClick={() => move(-1)} aria-label="Previous reel" className="grid h-12 w-12 place-items-center rounded-full border border-rule text-2xl text-wine transition-colors hover:bg-parchment">‹</button>
      <p className="min-w-20 text-center text-sm tabular-nums text-muted" aria-live="polite" aria-atomic="true">{String(current + 1).padStart(2, "0")} / {String(reels.length).padStart(2, "0")}</p>
      <button type="button" onClick={() => move(1)} aria-label="Next reel" className="grid h-12 w-12 place-items-center rounded-full border border-rule text-2xl text-wine transition-colors hover:bg-parchment">›</button>
    </div>}
  </div>;
}
