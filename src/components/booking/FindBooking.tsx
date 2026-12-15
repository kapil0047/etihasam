"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhoneField } from "../forms/PhoneField";

export function FindBooking() {
  const router = useRouter();
  const [cc, setCc] = useState("91");
  const [phone, setPhone] = useState("");
  const [reference, setReference] = useState("");
  const [sent, setSent] = useState(false);
  const [demo, setDemo] = useState<string>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const d = await post("/api/otp/request", { countryCode: cc, phone });
    setBusy(false);
    if (!d.ok) return setErr(d.error);
    setSent(true);
    setDemo(d.demoCode);
  }
  async function find(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const v = await post("/api/otp/verify", { countryCode: cc, phone, code });
    if (!v.ok) {
      setBusy(false);
      return setErr(v.error);
    }
    const l = await post("/api/bookings/lookup", { reference });
    setBusy(false);
    if (!l.ok) return setErr(l.error);
    router.push(l.managePath);
  }

  return (
    <form onSubmit={sent ? find : send} className="space-y-5" noValidate>
      <div>
        <label className="label" htmlFor="ref">
          Booking reference
        </label>
        <input id="ref" className="field uppercase tracking-wider" placeholder="ETH-XXXXXX" value={reference} onChange={(e) => setReference(e.target.value)} autoComplete="off" required />
      </div>
      <PhoneField cc={cc} phone={phone} onCc={setCc} onPhone={setPhone} disabled={sent} />
      {sent && (
        <div>
          <label className="label" htmlFor="code">
            6-digit code
          </label>
          <input id="code" className="field max-w-[11rem] text-center text-xl tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoFocus />
          {demo && <p className="mt-2 text-sm text-[#7a5c27]">Demo SMS adapter: your code is <strong>{demo}</strong></p>}
        </div>
      )}
      {err && (
        <p role="alert" className="rounded-md bg-[#f3e4e6] px-4 py-3 text-sm text-[#582b35]">
          {err}
        </p>
      )}
      <button type="submit" className="btn btn-ink w-full sm:w-auto" disabled={busy || !reference || phone.length < 6 || (sent && code.length !== 6)}>
        {sent ? "Verify and find booking" : "Send verification code"}
      </button>
    </form>
  );
}
