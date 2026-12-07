import { CornerDownRight } from "lucide-react";
import type { WorkItem } from "@/lib/content/types";
import { Photo } from "@/components/ui/Photo";
import { ProjectVideo } from "./ProjectVideo";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/**
 * Distinct pieces of work carried out on a project, in order. Items marked `highlight`
 * are shown as a highlighted sub-item of the item before them.
 */
export function WorkItems({ items }: { items: WorkItem[] }) {
  let number = 0;
  return (
    <section aria-labelledby="work-items-heading">
      <p className="eyebrow mb-4">Work executed</p>
      <h2 id="work-items-heading" className="text-3xl font-extrabold">
        Work carried out at this project
      </h2>
      <ol className="mt-8 space-y-5">
        {items.map((item) => {
          if (!item.highlight) number += 1;
          const portrait = item.image ? item.image.height > item.image.width : false;
          return (
            <Reveal
              as="li"
              key={item.title}
              className={cn(
                "rounded-sm border p-6 sm:p-7",
                item.highlight ? "ml-4 border-amber-300 border-l-4 border-l-amber-500 bg-amber-50/60 sm:ml-12" : "border-concrete-200 bg-white",
              )}
            >
              <div className={cn("grid gap-6", item.image && !item.video && (portrait ? "sm:grid-cols-[1fr_150px]" : "sm:grid-cols-[1fr_220px]"))}>
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-[0.14em]">
                    {item.highlight ? (
                      <span className="inline-flex items-center gap-1.5 text-amber-800">
                        <CornerDownRight className="size-3.5" aria-hidden="true" /> Highlighted work
                      </span>
                    ) : (
                      <span className="font-display text-amber-700">{String(number).padStart(2, "0")}</span>
                    )}
                    {item.category && (
                      <>
                        <span aria-hidden="true" className="h-3 w-px bg-concrete-300" />
                        <span className="text-concrete-500">{item.category}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-3 text-xl font-bold sm:text-2xl">{item.title}</h3>
                  {item.workExecuted && (
                    <p className="mt-3 text-[15px]">
                      <span className="font-semibold text-concrete-600">Work executed: </span>
                      <span className="font-semibold text-ink">{item.workExecuted}</span>
                    </p>
                  )}
                  <p className="mt-3 text-[16px] leading-relaxed">{item.description}</p>
                </div>
                {item.image && !item.video && (
                  <Photo
                    media={item.image}
                    sizes="(min-width: 640px) 220px, 100vw"
                    className={cn("rounded-sm", portrait ? "aspect-[3/4] sm:self-start" : "aspect-[4/3] sm:self-start")}
                  />
                )}
              </div>
              {item.video && (
                <div className="mt-6 border-t border-concrete-200 pt-6">
                  <h4 className="mb-4 font-display text-base font-bold text-ink sm:text-lg">{item.video.title ?? `${item.title} – Project in Action`}</h4>
                  <ProjectVideo video={item.video} title={`${item.video.title ?? item.title}: Vala Waterproofing project video`} tone="light" />
                </div>
              )}
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}
