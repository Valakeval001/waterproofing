import Image from "next/image";
import type { Media } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/**
 * next/image wrapper for content media. Fills its (positioned) parent.
 * Representative (stock) imagery always carries a visible label so it is
 * never mistaken for Vala's own completed work.
 */
export function Photo({
  media,
  sizes,
  priority,
  className,
  imgClassName,
  hideLabel,
}: {
  media: Media;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  hideLabel?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-concrete-200", className)}>
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={media.src.endsWith(".svg")}
        className={cn("object-cover", imgClassName)}
      />
      {media.representative && !hideLabel && <RepresentativeLabel />}
    </div>
  );
}

export function RepresentativeLabel({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute bottom-2 left-2 z-10 rounded-xs bg-black/55 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-sm",
        className,
      )}
    >
      Representative image
    </span>
  );
}
