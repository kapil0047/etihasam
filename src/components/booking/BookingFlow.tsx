"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DayView, SlotView } from "@/lib/availability";
import type { ReservationView } from "@/lib/reservation-view";
import type { Alternative } from "@/lib/booking";
import { PhoneField } from "../forms/PhoneField";

type Offering = {
  slug: string;
  title: string;
  venue: string;
  eligibility: string | null;
  duration: string | null;
  maxPartySize: number;
  price: string | null;
  isDemo: boolean;
};
type Avail = { timezone: string; tzLabel: string; days: DayView[] };
type Step = "pick" | "details" | "done";

const fmtDay = (day: string) => {
  const d = new Date(`${day}T12:00:00Z`);
  return {
    wd: d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
    dn: d.toLocaleDateString("en-IN", { day: "numeric", timeZone: "UTC" }),
    mo: d.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }),
    long: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  };
};
const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function BookingFlow({ offering, initial }: { offering: Offering; initial: Avail }) {
  const [avail, setAvail] = useState<Avail>(initial);
  const [step, setStep] = useState<Step>("pick");
  const [party, setParty] = useState(Math.min(2, offering.maxPartySize));
  const firstBookable = initial.days.find((d) => d.bookable > 0)?.day ?? initial.days[0]?.day;
  const [day, setDay] = useState<string>(firstBookable);
  const [slotId, setSlotId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [cc, setCc] = useState("91");
  const [phone, setPhone] = useState("");
  const [phoneErr, setPhoneErr] = useState<string>();
  const [otpSent, setOtpSent] = useState(false);
  const [demoCode, setDemoCode] = useState<string>();
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [ack, setAck] = useState(!offering.eligibility);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "err" | "info"; text: string } | null>(null);
  const [alts, setAlts] = useState<Alternative[] | null>(null);
  const [result, setResult] = useState<ReservationView | null>(null);
  const idemKey = useRef<string>(newKey());
  const headingRef = useRef<HTMLHeadingElement>(null);

  const dayView = avail.days.find((d) => d.day === day);
  const slot: SlotView | undefined = useMemo(() => avail.days.flatMap((d) => d.slots).find((s) => s.id === slotId && s.state === "available" && s.remaining >= party), [avail, slotId, party]);
  const slotDay = useMemo(() => avail.days.find((d) => d.slots.some((s) => s.id === slotId))?.day, [avail, slotId]);

  const refresh = useCallback(async () => {
    const r = await fetch(`/api/availability?offering=${offering.slug}`, { cache: "no-store" });
    if (r.ok) {
      const data = await r.json();
      setAvail({ timezone: data.timezone, tzLabel: data.tzLabel, days: data.days });
      return data.days as DayView[];
    }
    return null;
  }, [offering.slug]);

  // Keep the list honest while someone is choosing.
  useEffect(() => {
    if (step !== "pick") return;
    const id = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(id);
  }, [step, refresh]);

  // Move focus to the new step's heading when the step changes — not on the
  // first render, so a page that embeds the flow (the home page) does not
  // jump to it on load.
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    headingRef.current?.focus();
  }, [step]);

  function chooseSlot(id: number) {
    if (id !== slotId) idemKey.current = newKey();
    setSlotId(id);
    setMsg(null);
  }

  async function sendCode() {
    setPhoneErr(undefined);
    setMsg(null);
    setBusy(true);
    try {
      const r = await fetch("/api/otp/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ countryCode: cc, phone }) });
      const data = await r.json();
      if (!data.ok) {
        if (data.field === "phone") setPhoneErr(data.error);
        else setMsg({ tone: "err", text: data.error });
        return;
      }
      setOtpSent(true);
      setDemoCode(data.demoCode);
      setMsg({ tone: "info", text: "We've sent a 6-digit code by SMS." });
    } catch {
      setMsg({ tone: "err", text: "We couldn't reach the server. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/otp/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ countryCode: cc, phone, code }) });
      const data = await r.json();
      if (!data.ok) setMsg({ tone: "err", text: data.error });
      else {
        setVerified(true);
        setMsg({ tone: "info", text: "Mobile number verified." });
      }
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!slot || busy) return;
    setBusy(true);
    setMsg(null);
    setAlts(null);
    try {
      const r = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: slot.id, partySize: party, guestName: name || undefined, countryCode: cc, phone, idempotencyKey: idemKey.current }),
      });
      const data = await r.json();
      if (data.ok) {
        setResult(data.reservation);
        setStep("done");
        return;
      }
      if (data.code === "VERIFY") {
        setVerified(false);
        setOtpSent(false);
        setCode("");
        setMsg({ tone: "err", text: "Your verification expired. Please verify your number again — your selection is kept." });
      } else if (data.code === "SOLD_OUT") {
        idemKey.current = newKey();
        setAlts(data.alternatives ?? []);
        setMsg({ tone: "err", text: data.message });
        await refresh();
      } else setMsg({ tone: "err", text: data.message ?? "Something went wrong. Please try again." });
    } catch {
      // Network failure: keep the same key so a retry cannot double-book.
      setMsg({ tone: "err", text: "We couldn't confirm because the connection dropped. Tap Confirm again — you won't be booked twice." });
    } finally {
      setBusy(false);
    }
  }

  function takeAlternative(a: Alternative) {
    setDay(a.day);
    chooseSlot(a.id);
    setAlts(null);
    setMsg({ tone: "info", text: `Switched to ${fmtDay(a.day).long}, ${a.time}. Check the details and confirm.` });
  }

  /* ---------------- render ---------------- */
  if (step === "done" && result) {
    return (
      <div className="space-y-6">
        <div role="status" className="rounded-xl border border-gold-deep/30 bg-white p-6 shadow-sm">
          <p className="eyebrow">Reservation confirmed</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-4xl outline-none">
            You&apos;re booked.
          </h2>
          <p className="mt-2 text-ink/75">We&apos;ve sent the details to your mobile by SMS{result.isDemo ? " (demo: see the local message preview)" : ""}.</p>
          <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-[0.9375rem]">
            {[
              ["Booking reference", <strong key="r" className="tabular-nums tracking-wide">{result.reference}</strong>],
              ["Experience", result.offering],
              ["Venue", result.venue],
              ["Date", result.date],
              ["Time", `${result.time} (${result.timezone})`],
              ["Party size", `${result.partySize} ${result.partySize === 1 ? "guest" : "guests"}`],
              ["Payment", result.amount ? `${result.amount} — ${result.paymentLabel}` : result.paymentLabel],
              ...(result.arrival ? [["Arrival", result.arrival]] : []),
            ].map(([k, v]) => (
              <div key={String(k)} className="grid grid-cols-[8.5rem_1fr] gap-3 py-3">
                <dt className="text-ink/60">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {result.eligibility && <p className="mt-4 text-sm text-ink/75">Eligibility: {result.eligibility}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={result.managePath} className="btn btn-ink">
              View or cancel booking
            </Link>
            <Link href="/" className="btn border border-ink/20 text-ink">
              Back to Etihasam
            </Link>
          </div>
          <p className="mt-4 text-xs text-ink/60">Keep your SMS: its secure link lets you view or cancel this booking. Bookmark the link above if you like.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Step indicator */}
      <ol className="flex gap-2 text-xs font-medium uppercase tracking-[0.14em]" aria-label="Booking steps">
        {["Choose a time", "Verify & confirm"].map((l, i) => {
          const active = (i === 0 && step === "pick") || (i === 1 && step === "details");
          return (
            <li key={l} aria-current={active ? "step" : undefined} className={`flex-1 border-t-2 pt-2 ${active ? "border-gold-deep text-ink" : "border-ink/15 text-ink/50"}`}>
              {i + 1}. {l}
            </li>
          );
        })}
      </ol>

      {step === "pick" && (
        <section aria-labelledby="pick-h" className="space-y-7">
          <h2 id="pick-h" ref={headingRef} tabIndex={-1} className="sr-only">
            Choose a date and time
          </h2>

          <div>
            <p className="label" id="party-l">
              Party size
            </p>
            <div className="flex items-center gap-3" role="group" aria-labelledby="party-l">
              <button type="button" className="h-12 w-12 rounded-full border border-ink/25 text-2xl disabled:opacity-30" onClick={() => setParty((p) => Math.max(1, p - 1))} disabled={party <= 1} aria-label="Fewer guests">
                −
              </button>
              <output className="min-w-[6.5rem] text-center text-lg font-semibold" aria-live="polite">
                {party} {party === 1 ? "guest" : "guests"}
              </output>
              <button type="button" className="h-12 w-12 rounded-full border border-ink/25 text-2xl disabled:opacity-30" onClick={() => setParty((p) => Math.min(offering.maxPartySize, p + 1))} disabled={party >= offering.maxPartySize} aria-label="More guests">
                +
              </button>
            </div>
            <p className="mt-1.5 text-xs text-ink/60">Up to {offering.maxPartySize} per booking. Only times with room for your whole party can be chosen.</p>
          </div>

          <div>
            <p className="label" id="day-l">
              Date
            </p>
            <div role="radiogroup" aria-labelledby="day-l" className="-mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] sm:mx-0 sm:px-0">
              {avail.days.map((d) => {
                const f = fmtDay(d.day);
                const fits = d.slots.some((s) => s.state === "available" && s.remaining >= party);
                const sel = d.day === day;
                const status = d.blackout ? "Closed" : fits ? `${d.slots.filter((s) => s.state === "available" && s.remaining >= party).length} times` : d.slots.length === 0 ? "No times" : "Full";
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    aria-label={`${f.long}: ${status}`}
                    onClick={() => setDay(d.day)}
                    className={`flex min-w-[4.6rem] shrink-0 snap-start flex-col items-center rounded-xl border px-2 py-2.5 transition-colors ${
                      sel ? "border-burgundy bg-burgundy text-ivory shadow-[0_0_0_3px_#faf4ec,0_0_0_4px_rgb(175_121_47/0.7)]" : fits ? "border-antique/45 bg-[#fffaf2] hover:border-burgundy/60" : "border-ink/10 bg-ivory-2 text-ink/45"
                    }`}
                  >
                    <span className="text-xs uppercase">{f.wd}</span>
                    <span className="font-display text-2xl leading-tight">{f.dn}</span>
                    <span className="text-xs">{f.mo}</span>
                    <span className={`mt-1 text-[10px] font-semibold uppercase tracking-wide ${sel ? "text-gold-light" : fits ? "text-[#2f6b3d]" : ""}`}>{status}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="label" id="time-l">
                Start time
              </p>
              <p className="text-xs text-ink/60">Times in {avail.tzLabel}</p>
            </div>
            {dayView?.blackout ? (
              <p className="rounded-lg bg-ivory-2 px-4 py-4 text-sm">The venue is closed on this date{dayView.blackout ? ` — ${dayView.blackout}` : ""}.</p>
            ) : !dayView || dayView.slots.length === 0 ? (
              <p className="rounded-lg bg-ivory-2 px-4 py-4 text-sm">No sessions are scheduled on this date.</p>
            ) : (
              <ul role="radiogroup" aria-labelledby="time-l" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {dayView.slots.map((s) => {
                  const fits = s.state === "available" && s.remaining >= party;
                  const sel = s.id === slot?.id;
                  const label =
                    s.state === "past" ? "Past" : s.state === "closed" ? "Closed" : s.state === "full" ? "Full" : s.remaining < party ? `Only ${s.remaining} left` : s.remaining <= 2 ? `${s.remaining} left` : "Available";
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        aria-disabled={!fits}
                        disabled={!fits}
                        onClick={() => chooseSlot(s.id)}
                        className={`flex min-h-14 w-full items-center justify-between rounded-xl border px-3.5 text-left transition-colors ${
                          sel ? "border-burgundy bg-burgundy text-ivory shadow-[0_0_0_3px_#faf4ec,0_0_0_4px_rgb(175_121_47/0.7)]" : fits ? "border-antique/45 bg-[#fffaf2] hover:border-burgundy/60" : "cursor-not-allowed border-ink/10 bg-ivory-2 text-ink/45"
                        }`}
                      >
                        <span className={`text-lg font-semibold tabular-nums ${s.state === "past" ? "line-through" : ""}`}>{s.time}</span>
                        <span className={`text-xs font-medium ${sel ? "text-gold-light" : fits ? "text-[#2f6b3d]" : ""}`}>{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Sticky, thumb-reachable continue bar */}
          <div className="sticky bottom-0 -mx-5 border-t border-ink/10 bg-ivory/95 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            <p className="mb-2 min-h-5 text-sm text-ink/75" aria-live="polite">
              {slot && slotDay ? `${fmtDay(slotDay).long} · ${slot.time} · ${party} ${party === 1 ? "guest" : "guests"}` : "Choose a time to continue."}
            </p>
            <button type="button" className="btn btn-ink w-full sm:w-auto" disabled={!slot} onClick={() => setStep("details")}>
              Continue
            </button>
          </div>
        </section>
      )}

      {step === "details" && slot && slotDay && (
        <section aria-labelledby="det-h" className="space-y-7">
          <h2 id="det-h" ref={headingRef} tabIndex={-1} className="font-display text-3xl outline-none">
            Check and confirm
          </h2>

          <div className="rounded-xl border border-ink/15 bg-white p-5">
            <dl className="space-y-2 text-[0.9375rem]">
              {[
                ["Experience", offering.title],
                ["Venue", offering.venue],
                ["Date", fmtDay(slotDay).long],
                ["Time", `${slot.time} (${avail.tzLabel})`],
                ["Party size", `${party} ${party === 1 ? "guest" : "guests"}`],
                ...(offering.duration ? [["Duration", offering.duration]] : []),
                ["Payment", offering.price ? `${offering.price} — pay later at the venue. Nothing is charged online.` : "Pay later — no online payment or card details."],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3">
                  <dt className="text-ink/60">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <button type="button" className="mt-4 text-sm font-medium text-gold-deep underline" onClick={() => setStep("pick")}>
              Change date, time or party size
            </button>
          </div>

          {offering.eligibility && (
            <div className="rounded-xl bg-ivory-2 p-5">
              <p className="text-sm font-semibold">Eligibility</p>
              <p className="mt-1 text-sm">{offering.eligibility}</p>
              <label className="mt-3 flex min-h-11 items-start gap-3 text-sm">
                <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#7a5c27]" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                <span>I confirm this applies to my party.</span>
              </label>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="guest-name">
                Name for the booking <span className="font-normal text-ink/60">(optional)</span>
              </label>
              <input id="guest-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </div>
            <PhoneField
              cc={cc}
              phone={phone}
              onCc={(v) => {
                setCc(v);
                setVerified(false);
                setOtpSent(false);
              }}
              onPhone={(v) => {
                setPhone(v);
                setVerified(false);
                setOtpSent(false);
              }}
              error={phoneErr}
              disabled={verified}
            />
            {!verified && (
              <button type="button" className="btn btn-ink" onClick={sendCode} disabled={busy || phone.replace(/\D/g, "").length < 6}>
                {otpSent ? "Send a new code" : "Send verification code"}
              </button>
            )}
            {otpSent && !verified && (
              <div className="rounded-xl border border-ink/15 bg-white p-4">
                <label className="label" htmlFor="otp">
                  6-digit code
                </label>
                <div className="flex gap-2">
                  <input
                    id="otp"
                    className="field max-w-[11rem] text-center text-xl tracking-[0.4em]"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    autoFocus
                  />
                  <button type="button" className="btn btn-ink" onClick={verify} disabled={busy || code.length !== 6}>
                    Verify
                  </button>
                </div>
                {demoCode && (
                  <p className="mt-3 rounded-md border border-dashed border-[#7a5c27] px-3 py-2 text-sm text-[#7a5c27]">
                    Demo SMS adapter (development only): your code is <strong className="tabular-nums">{demoCode}</strong>
                  </p>
                )}
              </div>
            )}
            {verified && <p className="text-sm font-medium text-[#2f6b3d]">✓ Mobile number verified</p>}
          </div>

          {msg && (
            <p role={msg.tone === "err" ? "alert" : "status"} className={`rounded-md px-4 py-3 text-sm ${msg.tone === "err" ? "bg-[#f3e4e6] text-[#57252d]" : "bg-[#e3efe4] text-[#24502f]"}`}>
              {msg.text}
            </p>
          )}

          {alts && (
            <div className="rounded-xl border border-ink/15 bg-white p-4">
              <p className="text-sm font-semibold">Nearest times with room for {party}:</p>
              {alts.length === 0 ? (
                <p className="mt-2 text-sm">No nearby times have enough places. Try another date or a smaller party.</p>
              ) : (
                <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                  {alts.map((a) => (
                    <li key={a.id}>
                      <button type="button" className="w-full rounded-lg border border-ink/20 px-3 py-2.5 text-left hover:border-ink" onClick={() => takeAlternative(a)}>
                        <span className="block text-sm">{fmtDay(a.day).long}</span>
                        <span className="text-lg font-semibold">{a.time}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="sticky bottom-0 -mx-5 border-t border-ink/10 bg-ivory/95 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            <button type="button" className="btn btn-ink w-full sm:w-auto" onClick={confirm} disabled={!verified || !ack || busy}>
              {busy ? "Confirming…" : "Confirm reservation — pay later"}
            </button>
            {!verified && <p className="mt-2 text-xs text-ink/60">Verify your mobile number to confirm.</p>}
          </div>
        </section>
      )}
    </div>
  );
}
