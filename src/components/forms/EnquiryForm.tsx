"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { submitEnquiryAction, type EnquiryFormState } from "@/app/actions/enquiry";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ServiceOption {
  slug: string;
  title: string;
  group: string;
}

const initialState: EnquiryFormState = { status: "idle" };

export function EnquiryForm({ services, defaultService = "", compact }: { services: ServiceOption[]; defaultService?: string; compact?: boolean }) {
  const [state, formAction, pending] = useActionState(submitEnquiryAction, initialState);
  const [startedAt, setStartedAt] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => setStartedAt(String(Date.now())), []);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      statusRef.current?.focus();
    }
    if (state.status === "error") {
      const firstInvalid = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
      (firstInvalid ?? statusRef.current)?.focus();
    }
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-4 py-6 outline-none">
        <CheckCircle2 className="size-12 text-emerald-600" aria-hidden="true" />
        <h3 className="text-2xl font-extrabold">Enquiry received</h3>
        <p className="text-[15px] leading-relaxed">{state.message}</p>
        <Button type="button" variant="outline" onClick={() => window.location.reload()}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  const v = state.values ?? {};
  const err = state.fieldErrors ?? {};
  const groups = [...new Set(services.map((s) => s.group))];
  const field = (name: keyof NonNullable<EnquiryFormState["fieldErrors"]>) => ({
    id: `${uid}-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `${uid}-${name}-error` : undefined,
    defaultValue: v[name],
  });
  const ErrorText = ({ name }: { name: keyof NonNullable<EnquiryFormState["fieldErrors"]> }) =>
    err[name] ? (
      <p id={`${uid}-${name}-error`} className="field-error">
        {err[name]}
      </p>
    ) : null;

  return (
    <form ref={formRef} action={formAction} noValidate className="space-y-5" aria-describedby={state.status === "error" ? `${uid}-status` : undefined}>
      <div
        ref={statusRef}
        id={`${uid}-status`}
        tabIndex={-1}
        role="alert"
        className={cn("outline-none", state.status === "error" ? "flex items-start gap-3 rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-800" : "hidden")}
      >
        {state.status === "error" && (
          <>
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {state.message}
          </>
        )}
      </div>

      <div className={cn("grid gap-5", !compact && "sm:grid-cols-2")}>
        <div>
          <label htmlFor={`${uid}-name`} className="field-label">
            Full name <span className="text-red-700">*</span>
          </label>
          <input {...field("name")} type="text" autoComplete="name" required maxLength={100} className="field-input" />
          <ErrorText name="name" />
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className="field-label">
            Mobile number <span className="text-red-700">*</span>
          </label>
          <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" required maxLength={20} placeholder="+91" className="field-input" />
          <ErrorText name="phone" />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className="field-label">
            Email <span className="text-red-700">*</span>
          </label>
          <input {...field("email")} type="email" autoComplete="email" required maxLength={160} className="field-input" />
          <ErrorText name="email" />
        </div>
        <div>
          <label htmlFor={`${uid}-location`} className="field-label">
            Site location
          </label>
          <input {...field("location")} type="text" autoComplete="address-level2" maxLength={120} placeholder="e.g. Andheri, Mumbai" className="field-input" />
          <ErrorText name="location" />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-service`} className="field-label">
          Service required
        </label>
        <select {...field("service")} defaultValue={v.service ?? defaultService} className="field-input appearance-auto">
          <option value="">Not sure / general enquiry</option>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {services
                .filter((s) => s.group === g)
                .map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className="field-label">
          Project requirement <span className="text-red-700">*</span>
        </label>
        <textarea
          {...field("message")}
          required
          rows={compact ? 4 : 5}
          maxLength={3000}
          placeholder="Describe the problem: where the leak is, type of roof or structure, approximate area, urgency…"
          className="field-input resize-y"
        />
        <ErrorText name="message" />
      </div>

      {/* Anti-spam: honeypot (hidden from people & assistive tech) + fill time */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />

      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-concrete-500">
          By submitting, you agree to be contacted about your enquiry. See our{" "}
          <a href="/privacy-policy" className="underline underline-offset-2 hover:text-navy-900">
            privacy policy
          </a>
          .
        </p>
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending} className="shrink-0">
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              Send Enquiry <Send className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
