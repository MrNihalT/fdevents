"use client";
import { useState } from "react";
import type { Reel } from "@/lib/content/managed-types";
export function InstagramReel({ reel }: { reel: Reel }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <article className="overflow-hidden rounded-2xl border border-rule bg-card">
      <div className="aspect-[9/14] bg-wine-deep">
        {loaded ? (
          <iframe
            src={`https://www.instagram.com/reel/${reel.shortcode}/embed/`}
            title={reel.title}
            loading="lazy"
            allow="encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-6 px-10 text-center text-cream"
          >
            <span
              className="grid h-20 w-20 place-items-center rounded-full border border-cream/40 text-2xl"
              aria-hidden="true"
            >
              ▶
            </span>
            <span className="display text-3xl">{reel.title}</span>
            <span className="text-sm text-cream/70">Load Instagram reel</span>
          </button>
        )}
      </div>
      <div className="p-6">
        <h3 className="display text-2xl">{reel.title}</h3>
        {reel.description && (
          <p className="mt-3 text-sm text-muted">{reel.description}</p>
        )}
        <a
          href={`https://www.instagram.com/reel/${reel.shortcode}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block text-sm text-wine underline underline-offset-4"
        >
          Watch on Instagram
        </a>
        <p className="mt-3 text-xs text-muted">
          Loading the reel connects to Instagram. If embedding is unavailable,
          use the link above.
        </p>
      </div>
    </article>
  );
}
