"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    src: "/images/hero/hero-eco-earth.png",
    alt: "Glowing eco earth surrounded by a green forest waterfall",
    label: "A cleaner planet, powered by action",
  },
  {
    src: "/images/hero/hero-countryside.png",
    alt: "Golden hour eco-futurist countryside with clean energy and nature",
    label: "Smarter collection for greener communities",
  },
  {
    src: "/images/hero/hero-horizon.png",
    alt: "Hopeful horizon showing a greener sustainable future",
    label: "From pickup to recycling, fully tracked",
  },
] as const;

const DURATION_MS = 5200;

export function HeroImageBanner({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, DURATION_MS);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion]);

  const slide = SLIDES[index];

  return (
    <div
      className={cn(
        "group relative isolate overflow-hidden rounded-[2rem] border border-border/60 bg-emerald-950 shadow-2xl",
        className
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5] xl:aspect-[5/4]">
        <AnimatePresence mode="sync">
          <motion.div
            key={slide.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={reduceMotion ? { scale: 1 } : { scale: 1, x: "0%", y: "0%" }}
              animate={
                reduceMotion
                  ? { scale: 1 }
                  : { scale: 1.1, x: "-2%", y: "-1.5%" }
              }
              transition={{
                duration: DURATION_MS / 1000 + 1.1,
                ease: "easeOut",
              }}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={slide.src === SLIDES[0].src}
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* overlays for depth/readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/75 via-emerald-950/10 to-emerald-950/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-950/30 via-transparent to-transparent" />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[2rem]" />

        {/* caption */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.p
              key={slide.label}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="max-w-[18rem] text-sm font-medium leading-snug text-white/90 sm:text-base"
            >
              {slide.label}
            </motion.p>
          </AnimatePresence>

          <div className="mt-4 flex items-center gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === index ? "w-7 bg-lime-300" : "w-1.5 bg-white/40 hover:bg-white/70"
                )}
              />
            ))}
          </div>
        </div>

        {/* top badge */}
        <div className="absolute left-5 top-5 sm:left-6 sm:top-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-emerald-950/35 px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-emerald-50/90 uppercase backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-lime-300 shadow-[0_0_0_4px_rgba(190,242,100,0.15)]" />
            EcoSync in action
          </span>
        </div>
      </div>
    </div>
  );
}
