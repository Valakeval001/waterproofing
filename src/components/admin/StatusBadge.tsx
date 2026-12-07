import type { EnquiryStatus } from "@prisma/client";
import { statusMeta } from "@/lib/admin/enquiry-status";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  const meta = statusMeta(status);
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset", meta.className)}>{meta.label}</span>;
}

export function PublishedBadge({ published }: { published: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset",
        published ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-concrete-100 text-concrete-600 ring-concrete-300",
      )}
    >
      {published ? "Published" : "Draft"}
    </span>
  );
}
