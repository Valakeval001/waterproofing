"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { Media } from "@/lib/content/types";
import { RepresentativeLabel } from "@/components/ui/Photo";
import { cn } from "@/lib/utils";

type GalleryItem = Media & { caption?: string | null };

/** Width ÷ height. */
const ratio = (m: Media) => m.width / Math.max(1, m.height);
/** Tall images: shown whole (never cropped or blown up) over a blurred fill. */
const isPortrait = (m: Media) => ratio(m) < 0.95;

/**
 * Grid placement so the final row is always filled: the first image is featured
 * (2×2) when there are 3+ images; trailing images widen to close any gap.
 * When two images share the last row, the wider image takes the wide slot.
 * Mobile grid has 2 columns, desktop 3.
 */
function placement(i: number, items: Media[]): string {
  const n = items.length;
  const featured = n > 2;
  // Featured first image: 2 cols × 2 rows; on desktop its height comes from the rows beside it.
  if (featured && i === 0) return "col-span-2 row-span-2 aspect-[4/3] lg:aspect-auto";

  // Mobile (2 cols): items pair up after the featured one; a lone last item spans both.
  const restM = featured ? n - 1 : n;
  const mobile = restM % 2 === 1 && i === n - 1 ? "col-span-2 aspect-[16/9]" : "col-span-1 aspect-[4/3]";

  // Desktop (3 cols): featured block + 2 items fill rows 1–2; trailing items widen to fill the last row.
  const flowStart = featured ? 3 : 0;
  const tail = (n - flowStart) % 3;
  let desktop = "lg:col-span-1 lg:aspect-[4/3]";
  if (i >= flowStart && tail !== 0 && i >= n - tail) {
    if (tail === 1) desktop = "lg:col-span-3 lg:aspect-[21/9]";
    else {
      // Two items in the last row: one 1-col, one 2-col slot. Give the 2-col slot to the wider image.
      const [a, b] = [n - 2, n - 1];
      const wide = ratio(items[a]) > ratio(items[b]) ? a : b;
      desktop = i === wide ? "lg:col-span-2 lg:aspect-[8/3]" : "lg:col-span-1 lg:aspect-[4/3]";
    }
  }
  return `${mobile} ${desktop}`;
}

/** Responsive image grid with an accessible keyboard/touch lightbox. */
export function Gallery({ items, className }: { items: GalleryItem[]; className?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => {
    setIndex((current) => {
      if (current !== null) triggerRefs.current[current]?.focus();
      return null;
    });
  }, []);
  const step = useCallback((dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, close, step]);

  if (!items.length) return null;
  const active = index !== null ? items[index] : null;

  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3", className)}>
        {items.map((item, i) => (
          <li key={`${item.src}-${i}`} className={placement(i, items)}>
            <button
              ref={(el) => {
                triggerRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block h-full w-full overflow-hidden rounded-sm bg-concrete-200"
              aria-label={`View larger: ${item.caption ?? item.alt}`}
            >
              {isPortrait(item) ? (
                <>
                  {/* Tall photo: blurred fill behind, the whole photo in front (no cropping). */}
                  <Image src={item.src} alt="" aria-hidden="true" fill sizes="200px" className="scale-110 object-cover opacity-70 blur-xl" />
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={i === 0 ? "(min-width: 1024px) 30vw, 50vw" : "(min-width: 1024px) 20vw, 40vw"}
                    className="object-contain drop-shadow-lg transition duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </>
              ) : (
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={i === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, 50vw"}
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              )}
              <span className="absolute inset-0 bg-navy-950/0 transition group-hover:bg-navy-950/25" />
              <Expand className="absolute right-3 top-3 size-8 rounded-sm bg-white/90 p-1.5 text-navy-900 opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
              {item.representative && <RepresentativeLabel />}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {active && index !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
            className="fixed inset-0 z-[60] flex flex-col bg-navy-950/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && close()}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <div className="flex items-center justify-between p-4 text-sm text-white/70">
              <span>
                {index + 1} / {items.length}
              </span>
              <button ref={closeRef} type="button" onClick={close} className="rounded-sm p-2 text-white hover:bg-white/10" aria-label="Close image viewer">
                <X className="size-6" />
              </button>
            </div>
            <div className="relative flex-1" onClick={(e) => e.target === e.currentTarget && close()}>
              <motion.div key={active.src} className="absolute inset-4 sm:inset-x-20" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}>
                <Image src={active.src} alt={active.alt} fill sizes="100vw" className="object-contain" />
              </motion.div>
              {items.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-sm bg-white/10 p-3 text-white hover:bg-white/20 sm:left-4" aria-label="Previous image">
                    <ChevronLeft className="size-6" />
                  </button>
                  <button type="button" onClick={() => step(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm bg-white/10 p-3 text-white hover:bg-white/20 sm:right-4" aria-label="Next image">
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}
            </div>
            <p className="px-4 py-5 text-center text-sm text-white/80">
              {active.caption ?? active.alt}
              {active.representative && <span className="ml-2 text-white/65">(Representative image)</span>}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
