"use client";

import Image from "next/image";
import { useState } from "react";
import type { Reel } from "@/lib/content/managed-types";

/** Portrait media only. Instagram's social interface is never embedded or cropped. */
export function InstagramReel({ reel, number, active }: { reel: Reel; number: number; active: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const label = `Watch reel ${number} on Instagram (opens a new tab)`;
  const preview = <>
    {reel.poster ? <Image src={reel.poster} alt="" fill sizes="(min-width:640px) 320px, 72vw" quality={85} className="object-cover" /> : <div className="absolute inset-0 grid place-items-center bg-wine-deep text-cream/70"><span className="display text-5xl italic" aria-hidden="true">FD</span></div>}
    <span aria-hidden="true" className="absolute inset-0 bg-black/10" />
    <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-black/25 text-2xl text-white"><span className="ml-1">▶</span></span>
  </>;
  return <article className="relative h-full w-full overflow-hidden rounded-[1.75rem] border border-rule bg-wine-deep shadow-lg">
    {reel.videoUrl && !failed ? playing && active ? <video src={reel.videoUrl} poster={reel.poster} controls autoPlay playsInline preload="none" aria-label={`Event reel ${number}`} className="h-full w-full object-contain" onError={() => setFailed(true)} /> : <button type="button" className="relative block h-full w-full cursor-pointer" onClick={() => setPlaying(true)} tabIndex={active ? 0 : -1} aria-label={`Play event reel ${number}`}>{preview}</button> : <a href={`https://www.instagram.com/reel/${reel.shortcode}/`} target="_blank" rel="noopener noreferrer" className="relative block h-full w-full" tabIndex={active ? 0 : -1} aria-label={label}>{preview}</a>}
  </article>;
}
