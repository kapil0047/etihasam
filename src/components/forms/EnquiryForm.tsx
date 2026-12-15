"use client";

import { useId, useState } from "react";
import { PhoneField } from "./PhoneField";

type Props = {
  kind: "offering" | "partnership" | "general";
  offeringSlug?: string;
  offeringTitle?: string;
  topic?: string;
  /** Choices shown when the visitor has not picked an offering yet. */
  choices?: { slug: string; title: string }[];
  showPartySize?: boolean;
};

export function EnquiryForm({ kind, offeringSlug, offeringTitle, topic, choices, showPartySize = kind === "offering" }: Props) {
  const fid = useId();
  const [cc, setCc] = useState("91");
  const [phone, setPhone] = useState("");
  const [selected, setSelected] = useState(offeringSlug ?? "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          offeringSlug: selected || null,
          topic: topic ?? null,
          name: f.get("name"),
          countryCode: cc,
          phone,
          email: f.get("email") ?? "",
          organisation: f.get("organisation") ?? null,
          preferredDate: f.get("preferredDate") ?? "",
          partySize: f.get("partySize") || null,
          message: f.get("message"),
          website: f.get("website"),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setFieldErrors(data.fieldErrors ?? {});
      } else setDone(data.reference);
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="rounded-lg border border-gold-deep/30 bg-white/60 p-6 text-ink">
        <p className="eyebrow">Enquiry received</p>
        <p className="mt-2 font-display text-3xl">Thank you — we have your enquiry.</p>
        <p className="mt-3 text-ink/80">
          Your reference is <strong className="tabular-nums">{done}</strong>. This is not a booking: the team will review your request and contact you on the mobile number you
          gave.
        </p>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  return (
    <form onSubmit={submit} noValidate className="space-y-5 text-ink on-ivory" aria-describedby={error ? `${fid}-err` : undefined}>
      {offeringTitle ? (
        <p className="rounded-md bg-ivory-2 px-4 py-3 text-sm">
          Enquiring about <strong>{offeringTitle}</strong>
        </p>
      ) : choices && choices.length > 0 ? (
        <div>
          <label className="label" htmlFor={`${fid}-offering`}>
            What are you interested in?
          </label>
          <select id={`${fid}-offering`} className="field" value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">General enquiry</option>
            {choices.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor={`${fid}-name`}>
          Your name <span className="font-normal text-ink/60">(optional)</span>
        </label>
        <input id={`${fid}-name`} name="name" className="field" autoComplete="name" maxLength={80} />
      </div>
      <PhoneField id={`${fid}-phone`} cc={cc} phone={phone} onCc={setCc} onPhone={setPhone} error={fieldErrors.phone} />
      {kind === "partnership" && (
        <>
          <div>
            <label className="label" htmlFor={`${fid}-org`}>
              Organisation
            </label>
            <input id={`${fid}-org`} name="organisation" className="field" autoComplete="organization" maxLength={120} />
          </div>
          <div>
            <label className="label" htmlFor={`${fid}-email`}>
              Email <span className="font-normal text-ink/60">(optional)</span>
            </label>
            <input id={`${fid}-email`} name="email" type="email" className="field" autoComplete="email" aria-invalid={fieldErrors.email ? "true" : undefined} />
            {fieldErrors.email && <p className="mt-1.5 text-sm font-medium text-[#8e3a47]">{fieldErrors.email}</p>}
          </div>
        </>
      )}
      {kind !== "partnership" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor={`${fid}-date`}>
              Preferred date <span className="font-normal text-ink/60">(optional)</span>
            </label>
            <input id={`${fid}-date`} name="preferredDate" type="date" min={today} className="field" />
          </div>
          {showPartySize && (
            <div>
              <label className="label" htmlFor={`${fid}-party`}>
                Party size
              </label>
              <input id={`${fid}-party`} name="partySize" type="number" inputMode="numeric" min={1} max={200} defaultValue={2} className="field" />
            </div>
          )}
        </div>
      )}
      <div>
        <label className="label" htmlFor={`${fid}-msg`}>
          Message <span className="font-normal text-ink/60">(optional)</span>
        </label>
        <textarea id={`${fid}-msg`} name="message" rows={4} maxLength={2000} className="field" />
      </div>
      <div aria-hidden className="hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p id={`${fid}-err`} role="alert" className="rounded-md bg-[#f3e4e6] px-4 py-3 text-sm text-[#582b35]">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-ink w-full sm:w-auto" disabled={busy}>
        {busy ? "Sending…" : "Send enquiry"}
      </button>
      <p className="text-xs text-ink/60">Enquiries do not reserve a place. The team will reply to confirm what is possible.</p>
    </form>
  );
}
