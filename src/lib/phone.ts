/** Mobile number handling. Numbers are stored in E.164 (+<country><number>). */
export const COUNTRY_CODES = [
  { code: "91", label: "India (+91)" },
  { code: "971", label: "UAE (+971)" },
  { code: "44", label: "United Kingdom (+44)" },
  { code: "1", label: "USA / Canada (+1)" },
  { code: "65", label: "Singapore (+65)" },
  { code: "61", label: "Australia (+61)" },
  { code: "49", label: "Germany (+49)" },
  { code: "33", label: "France (+33)" },
] as const;

export type PhoneResult = { ok: true; e164: string } | { ok: false; error: string };

export function normalisePhone(countryCode: string, national: string): PhoneResult {
  const cc = String(countryCode || "").replace(/\D/g, "");
  let n = String(national || "").replace(/\D/g, "");
  if (!cc) return { ok: false, error: "Choose a country code." };
  if (!n) return { ok: false, error: "Enter your mobile number." };
  if (cc === "91") {
    if (n.length === 11 && n.startsWith("0")) n = n.slice(1);
    if (n.length === 12 && n.startsWith("91")) n = n.slice(2);
    if (n.length !== 10) return { ok: false, error: "Indian mobile numbers have 10 digits." };
    if (!/^[6-9]/.test(n)) return { ok: false, error: "Indian mobile numbers start with 6, 7, 8 or 9." };
  } else {
    n = n.replace(/^0+/, "");
    if (n.length < 6 || n.length + cc.length > 15) return { ok: false, error: "Check the number — it looks too short or too long." };
  }
  return { ok: true, e164: `+${cc}${n}` };
}

/** "+91 •••••• 4321" — safe to show to staff lists and in previews. */
export function maskPhone(e164: string): string {
  const last = e164.slice(-4);
  const m = /^\+(\d{1,3}?)(\d{6,14})$/.exec(e164);
  const cc = e164.startsWith("+91") ? "91" : m?.[1] ?? "";
  return `+${cc} •••••• ${last}`;
}
