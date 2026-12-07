"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PickerMedia {
  id: string;
  url: string;
  alt: string;
  isRepresentative: boolean;
}

/**
 * Selects one or many media assets from the library. Selection order is preserved
 * and submitted as repeated hidden inputs named `name`.
 */
export function MediaPicker({
  name,
  media,
  defaultSelected = [],
  multiple,
  label,
}: {
  name: string;
  media: PickerMedia[];
  defaultSelected?: string[];
  multiple?: boolean;
  label: string;
}) {
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? media.filter((m) => m.alt.toLowerCase().includes(q) || m.url.toLowerCase().includes(q)) : media;
  }, [media, query]);

  const toggle = (id: string) => {
    setSelected((cur) => {
      if (!multiple) return cur[0] === id ? [] : [id];
      return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    });
  };

  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-concrete-500">
          {multiple ? `${selected.length} selected. Click images in the order they should appear.` : selected.length ? "1 selected" : "None selected"}
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-concrete-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by alt text"
            aria-label="Filter media"
            className="field-input !py-1.5 pl-8 text-sm"
          />
        </div>
      </div>
      {media.length === 0 ? (
        <p className="rounded-sm border border-dashed border-concrete-300 p-6 text-center text-sm text-concrete-500">No media yet. Upload images in Media first.</p>
      ) : (
        <ul className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto rounded-sm border border-concrete-200 p-2 sm:grid-cols-5 lg:grid-cols-6">
          {filtered.map((m) => {
            const pos = selected.indexOf(m.id);
            const isSel = pos !== -1;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => toggle(m.id)}
                  aria-pressed={isSel}
                  title={m.alt}
                  className={cn("relative block aspect-square w-full overflow-hidden rounded-xs ring-offset-2 transition", isSel ? "ring-2 ring-amber-500" : "opacity-80 hover:opacity-100")}
                >
                  <Image src={m.url} alt={m.alt} fill sizes="120px" className="object-cover" unoptimized={m.url.endsWith(".svg")} />
                  {isSel && (
                    <span className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold text-navy-950">
                      {multiple ? pos + 1 : <Check className="size-3" />}
                    </span>
                  )}
                  {m.isRepresentative && <span className="absolute bottom-0 left-0 bg-black/60 px-1 text-[9px] text-white">Stock</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {selected.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}
    </fieldset>
  );
}
