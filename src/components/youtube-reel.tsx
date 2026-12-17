"use client";

import Image from "next/image";
import { useState } from "react";
import type { YouTubeReel } from "@/lib/content/managed-types";

/** The YouTube player loads only after a click and unmounts when the card changes. */
export function YouTubeReelCard({ reel, number, active }: { reel: YouTubeReel; number: number; active: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  return <article className="relative h-full w-full overflow-hidden rounded-[1.75rem] border border-rule bg-wine-deep shadow-lg">
    {playing && active ? <iframe
      src={`https://www.youtube-nocookie.com/embed/${reel.youtubeId}?autoplay=1&playsinline=1&rel=0`}
      title={`FD Events video ${number}`}
      className="h-full w-full border-0"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    /> : <button type="button" className="relative block h-full w-full cursor-pointer" onClick={() => setPlaying(true)} tabIndex={active ? 0 : -1} aria-label={`Play event video ${number}`}>
      {!imageFailed ? <Image src={`https://i.ytimg.com/vi/${reel.youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width:640px) 320px, 72vw" quality={85} className="object-cover" onError={() => setImageFailed(true)} /> : <span className="absolute inset-0 grid place-items-center text-cream/70"><span className="display text-5xl italic" aria-hidden="true">FD</span></span>}
      <span aria-hidden="true" className="absolute inset-0 bg-black/10" />
      <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-black/25 text-2xl text-white"><span className="ml-1">▶</span></span>
    </button>}
  </article>;
}
