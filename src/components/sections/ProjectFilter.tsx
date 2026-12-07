"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { NamedRef, Project } from "@/lib/content/types";
import { EditorialProjectCard, editorialLayout } from "./Cards";
import { cn } from "@/lib/utils";

/**
 * Category filter + editorial grid for the portfolio. Projects can belong to several
 * categories. State is mirrored to ?category= so filtered views are shareable.
 */
export function ProjectFilter({ projects, categories }: { projects: Project[]; categories: NamedRef[] }) {
  const [active, setActive] = useState("all");
  const reduce = useReducedMotion();

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category");
    if (fromUrl && categories.some((c) => c.slug === fromUrl)) setActive(fromUrl);
  }, [categories]);

  const select = (slug: string) => {
    setActive(slug);
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", slug);
    window.history.replaceState(null, "", url);
  };

  const inCategory = (slug: string) => (slug === "all" ? projects : projects.filter((p) => p.categories.some((c) => c.slug === slug)));
  const visible = inCategory(active);
  const layout = editorialLayout(visible.length);

  return (
    <>
      <div role="group" aria-label="Filter projects by category" className="mb-12 flex flex-wrap gap-2 border-b border-concrete-200 pb-8">
        {[{ slug: "all", name: "All projects" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => select(c.slug)}
            aria-pressed={active === c.slug}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 text-sm font-bold transition",
              active === c.slug ? "border-navy-900 bg-navy-900 text-white" : "border-concrete-300 bg-white text-ink hover:border-navy-900",
            )}
          >
            {c.name}
            <span className={cn("text-xs", active === c.slug ? "text-amber-500" : "text-concrete-500")}>{inCategory(c.slug).length}</span>
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      <motion.div
        key={active}
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-6 lg:gap-x-8 lg:gap-y-16"
      >
        {visible.map((p, i) => (
          <EditorialProjectCard key={p.slug} project={p} size={layout[i]} priority={i < 2} />
        ))}
      </motion.div>

      {visible.length === 0 && <p className="py-16 text-center text-concrete-500">No projects in this category yet.</p>}
    </>
  );
}
