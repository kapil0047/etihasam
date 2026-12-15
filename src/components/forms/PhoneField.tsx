"use client";

import { COUNTRY_CODES } from "@/lib/phone";

export function PhoneField({
  cc,
  phone,
  onCc,
  onPhone,
  error,
  id = "phone",
  autoFocus,
  disabled,
}: {
  cc: string;
  phone: string;
  onCc: (v: string) => void;
  onPhone: (v: string) => void;
  error?: string;
  id?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        Mobile number
      </label>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`${id}-cc`}>
          Country code
        </label>
        <select id={`${id}-cc`} className="field !w-[7.5rem] shrink-0" value={cc} onChange={(e) => onCc(e.target.value)} autoComplete="tel-country-code" disabled={disabled}>
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label.replace(/ \(.*/, "")} +{c.code}
            </option>
          ))}
        </select>
        <input
          id={id}
          className="field min-w-0"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={cc === "91" ? "98765 43210" : "Mobile number"}
          value={phone}
          onChange={(e) => onPhone(e.target.value.replace(/[^\d\s-]/g, ""))}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${id}-err` : `${id}-hint`}
          autoFocus={autoFocus}
          disabled={disabled}
          required
        />
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-medium text-[#8e3a47]">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink/60">
          Used only to contact you about this request.
        </p>
      )}
    </div>
  );
}
