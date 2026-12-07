import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BaseProps {
  label: string;
  name: string;
  /** Defaults to `name`; set when the same form renders more than once on a page. */
  id?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
}

export function TextField({
  label,
  name,
  id,
  hint,
  required,
  className,
  defaultValue,
  type = "text",
  maxLength,
  placeholder,
}: BaseProps & { defaultValue?: string | number | null; type?: string; maxLength?: number; placeholder?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id ?? name} className="field-label">
        {label} {required && <span className="text-red-700">*</span>}
      </label>
      <input
        id={id ?? name}
        name={name}
        type={type}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        defaultValue={defaultValue ?? ""}
        className="field-input"
      />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  name,
  id,
  hint,
  required,
  className,
  defaultValue,
  rows = 4,
  maxLength,
}: BaseProps & { defaultValue?: string | null; rows?: number; maxLength?: number }) {
  return (
    <div className={className}>
      <label htmlFor={id ?? name} className="field-label">
        {label} {required && <span className="text-red-700">*</span>}
      </label>
      <textarea id={id ?? name} name={name} rows={rows} required={required} maxLength={maxLength} defaultValue={defaultValue ?? ""} className="field-input resize-y" />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

/** Textarea where each line becomes one array item. */
export function LinesField(props: BaseProps & { defaultValue?: string[] | null; rows?: number }) {
  return <TextArea {...props} defaultValue={(props.defaultValue ?? []).join("\n")} hint={props.hint ?? "One item per line."} />;
}

export function SelectField({
  label,
  name,
  id,
  hint,
  required,
  className,
  defaultValue,
  options,
  placeholder,
}: BaseProps & { defaultValue?: string | null; options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id ?? name} className="field-label">
        {label} {required && <span className="text-red-700">*</span>}
      </label>
      <select id={id ?? name} name={name} required={required} defaultValue={defaultValue ?? ""} className="field-input appearance-auto">
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

export function Checkbox({ label, name, defaultChecked, hint, value = "on" }: { label: string; name: string; defaultChecked?: boolean; hint?: string; value?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="mt-1 size-4 accent-navy-900" />
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="block text-xs text-concrete-500">{hint}</span>}
      </span>
    </label>
  );
}

export function FormSection({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-sm border border-concrete-200 bg-white p-6 sm:p-8", className)}>
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 text-sm text-concrete-500">{description}</p>}
      <div className="mt-6 grid gap-5">{children}</div>
    </section>
  );
}
