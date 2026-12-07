"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { ActionState } from "@/lib/admin/action-state";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/** Form wrapper for admin server actions: pending state, success/error banners, optional reset. */
export function AdminForm({
  action,
  children,
  className,
  resetOnSuccess,
  id,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  id?: string;
}) {
  const [state, formAction] = useActionState(action, { status: "idle" });
  const ref = useRef<HTMLFormElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "success" && resetOnSuccess) ref.current?.reset();
    if (state.status !== "idle") bannerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state, resetOnSuccess]);

  return (
    <form ref={ref} id={id} action={formAction} className={className}>
      <div ref={bannerRef}>
        <StatusBanner state={state} />
      </div>
      {children}
    </form>
  );
}

export function StatusBanner({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;
  const success = state.status === "success";
  return (
    <div
      role={success ? "status" : "alert"}
      className={cn(
        "mb-6 flex items-start gap-3 rounded-sm border p-4 text-sm",
        success ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900",
      )}
    >
      {success ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" />}
      <div>
        <p className="font-semibold">{state.message}</p>
        {state.errors && state.errors.length > 0 && (
          <ul className="mt-2 list-disc space-y-0.5 pl-4">
            {state.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function SubmitButton({ children = "Save changes", variant = "primary", className }: { children?: ReactNode; variant?: "primary" | "dark" | "danger" | "outline"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className={className}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </Button>
  );
}

/** Submit button that asks for confirmation first (for destructive actions). */
export function ConfirmButton({
  children,
  message = "Are you sure? This cannot be undone.",
  variant = "danger",
  size = "sm",
}: {
  children: ReactNode;
  message?: string;
  variant?: "danger" | "outline" | "ghost";
  size?: "sm" | "md";
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      {children}
    </Button>
  );
}
