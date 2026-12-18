"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const subscribeMobile = (listener: () => void) => {
  const query = window.matchMedia("(max-width: 639px)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};
const mobileSnapshot = () => window.matchMedia("(max-width: 639px)").matches;
const serverSnapshot = () => false;
const spring = { type: "spring" as const, stiffness: 210, damping: 30, mass: .85 };

/** Server-rendered cards with native scrolling as the no-JavaScript fallback. */
export function HomeServiceCarousel({ children, featuredCount }: { children: ReactNode[]; featuredCount: number }) {
  const mobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, serverSnapshot);
  const reduce = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const animation = useRef<{ stop: () => void } | null>(null);
  const suppressClickUntil = useRef(0);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [geometry, setGeometry] = useState({ step: 0, max: 0 });
  const count = children.length;

  useEffect(() => {
    const list = track.current, frame = viewport.current;
    if (!list || !frame) return;
    animation.current?.stop();
    x.set(0);
    const observer = new ResizeObserver(() => {
      const items = list.children;
      const step = items.length > 1 ? (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft : 0;
      const max = Math.max(0, list.scrollWidth - frame.clientWidth);
      setGeometry(previous => previous.step === step && previous.max === max ? previous : { step, max });
      // A breakpoint or orientation change starts from a known, visible card.
      x.set(0);
      setActive(0);
    });
    observer.observe(frame);
    observer.observe(list);
    return () => { observer.disconnect(); animation.current?.stop(); };
  }, [mobile, x]);

  function goTo(index: number) {
    if (!mobile || !geometry.step) return;
    const next = Math.max(0, Math.min(count - 1, index));
    const target = -Math.min(geometry.max, next * geometry.step);
    animation.current?.stop();
    setActive(next);
    if (reduce) x.set(target);
    else animation.current = animate(x, target, spring);
  }

  return <div className="home-service-carousel" data-enhanced={mobile || undefined}>
    <p className="mb-4 flex items-center justify-between text-sm text-muted sm:hidden"><span>Swipe to explore all {count} services</span><span aria-hidden="true">← &nbsp; →</span></p>
    <div ref={viewport} className="home-service-viewport">
      <motion.ul ref={track} className="home-service-track" aria-label="Browse all event services" tabIndex={0}
        style={{ x: mobile ? x : 0 }} drag={mobile && geometry.max > 0 ? "x" : false} dragConstraints={{ left: -geometry.max, right: 0 }} dragElastic={.06} dragMomentum={false} dragDirectionLock
        onPointerDown={() => { animation.current?.stop(); dragged.current = false; suppressClickUntil.current = 0; }}
        onDragStart={() => { animation.current?.stop(); dragged.current = true; }}
        onDrag={(_, info) => {
          if (geometry.step && Math.abs(info.offset.x) > 4) setActive(Math.max(0, Math.min(count - 1, Math.round(-x.get() / geometry.step))));
        }}
        onDragEnd={(_, info) => {
          suppressClickUntil.current = performance.now() + 250;
          goTo(Math.round((-x.get() - info.velocity.x * .12) / geometry.step));
        }}
        onClickCapture={event => {
          if (dragged.current || performance.now() < suppressClickUntil.current) { event.preventDefault(); event.stopPropagation(); }
        }}
        onFocusCapture={event => {
          if (!mobile) return;
          const slide = (event.target as HTMLElement).closest<HTMLElement>("[data-service-index]");
          if (slide && event.target !== track.current) goTo(Number(slide.dataset.serviceIndex));
        }}
        onKeyDown={event => {
          dragged.current = false;
          suppressClickUntil.current = 0;
          if (!mobile) return;
          const next = event.key === "ArrowRight" ? active + 1 : event.key === "ArrowLeft" ? active - 1 : event.key === "Home" ? 0 : event.key === "End" ? count - 1 : null;
          if (next !== null) { event.preventDefault(); goTo(next); }
        }}>
        {children.map((child, index) => <motion.li key={index} data-service-index={index} className={`home-service-slide${index >= featuredCount ? " sm:hidden" : ""}`}
          animate={{ scale: mobile && !reduce && active !== index ? .975 : 1, opacity: mobile && !reduce && active !== index ? .84 : 1 }}
          transition={reduce ? { duration: 0 } : spring}>
          {child}
        </motion.li>)}
      </motion.ul>
    </div>
    <div className="mt-5 flex items-center gap-5 sm:hidden">
      <div className="h-px flex-1 overflow-hidden bg-rule" aria-hidden="true"><motion.div className="h-full origin-left bg-wine" animate={{ scaleX: (active + 1) / count }} transition={reduce ? { duration: 0 } : spring} /></div>
      <p className="min-w-14 text-center text-xs tabular-nums tracking-[.12em] text-wine" aria-live="polite" aria-atomic="true">{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</p>
      <div className="flex gap-2">
        <button type="button" aria-label="Previous service" disabled={active === 0} onClick={() => goTo(active - 1)} className="service-swipe-control">←</button>
        <button type="button" aria-label="Next service" disabled={active === count - 1} onClick={() => goTo(active + 1)} className="service-swipe-control">→</button>
      </div>
    </div>
  </div>;
}
