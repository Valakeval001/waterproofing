import type { CSSProperties, ReactNode } from "react";

/**
 * Scroll-reveal wrapper (server component, zero JS per instance).
 * Content is fully visible in the server HTML; the `js-reveal` class (set by an
 * inline script in <head>) opts into the fade-up, and <RevealObserver/> marks
 * elements visible as they enter the viewport. If JS fails, nothing is hidden.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article";
}) {
  const style = delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined;
  return (
    <Tag data-reveal="" className={className} style={style}>
      {children}
    </Tag>
  );
}
