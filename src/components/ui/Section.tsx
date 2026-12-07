import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type Tone = "white" | "concrete" | "navy";

const tones: Record<Tone, string> = {
  white: "bg-white",
  concrete: "bg-concrete-50",
  navy: "bg-navy-950 text-white/75",
};

export function Section({
  id,
  tone = "white",
  className,
  children,
  labelledBy,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("relative py-20 sm:py-24 lg:py-28", tones[tone], className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "dark",
  action,
  as: Tag = "h2",
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal
      className={cn(
        "mb-12 flex flex-col gap-6 lg:mb-16",
        align === "center" ? "items-center text-center" : "lg:flex-row lg:items-end lg:justify-between",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && <p className={cn("eyebrow mb-4", tone === "light" && "eyebrow-light", align === "center" && "justify-center")}>{eyebrow}</p>}
        <Tag
          id={id}
          className={cn(
            "text-3xl font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.75rem]",
            tone === "light" && "text-white",
          )}
        >
          {title}
        </Tag>
        {intro && <p className={cn("mt-5 text-lg leading-relaxed", tone === "light" ? "text-white/70" : "text-body")}>{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
