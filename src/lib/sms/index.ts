import { eq, sql } from "drizzle-orm";
import type { DB } from "@/db";
import { devSettings, smsOutbox } from "@/db/schema";
import { config } from "../config";
import { maskPhone } from "../phone";

export type SendResult =
  | { ok: true; id: string }
  | { ok: false; error: string; retryable: boolean };

export interface SmsProvider {
  readonly name: string;
  send(to: string, body: string, meta: { purpose: string; idempotencyKey?: string }): Promise<SendResult>;
}

/**
 * Explicit local demo adapter. Nothing leaves the machine: messages are written
 * to `sms_outbox` and shown at /staff/messages. For testing retries, set
 * dev_settings.demo_sms_fail_remaining to N to make the next N sends fail.
 */
export class DemoSmsProvider implements SmsProvider {
  readonly name = "demo";
  constructor(private db: DB) {}
  async send(to: string, body: string, meta: { purpose: string }): Promise<SendResult> {
    const res = await this.db.execute<{ value: string }>(sql`
      UPDATE dev_settings SET value = (value::int - 1)::text
      WHERE key = 'demo_sms_fail_remaining' AND value::int > 0
      RETURNING value`);
    if (res.rows.length > 0) {
      return { ok: false, error: "Demo adapter: simulated provider outage", retryable: true };
    }
    const [row] = await this.db
      .insert(smsOutbox)
      .values({ toMasked: maskPhone(to), body, purpose: meta.purpose })
      .returning({ id: smsOutbox.id });
    return { ok: true, id: `demo-${row.id}` };
  }
}

export async function setDemoFailures(db: DB, n: number) {
  await db
    .insert(devSettings)
    .values({ key: "demo_sms_fail_remaining", value: String(n) })
    .onConflictDoUpdate({ target: devSettings.key, set: { value: String(n) } });
}
export async function getDemoFailures(db: DB) {
  const [r] = await db.select().from(devSettings).where(eq(devSettings.key, "demo_sms_fail_remaining"));
  return r ? Number(r.value) : 0;
}

/** Twilio Programmable Messaging (REST). Credentials stay on the server. */
export class TwilioSmsProvider implements SmsProvider {
  readonly name = "twilio";
  async send(to: string, body: string): Promise<SendResult> {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM;
    if (!sid || !token || !from) return { ok: false, error: "Twilio is not configured", retryable: false };
    try {
      const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ To: to, From: from, Body: body }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = (await r.json().catch(() => ({}))) as { sid?: string; message?: string; code?: number };
      if (r.ok && data.sid) return { ok: true, id: data.sid };
      return { ok: false, error: `Twilio ${r.status}: ${data.message ?? "error"}`, retryable: r.status === 429 || r.status >= 500 };
    } catch (e) {
      return { ok: false, error: `Twilio network error: ${(e as Error).message}`, retryable: true };
    }
  }
}

/**
 * MSG91 Flow API (India, DLT). Create one DLT-approved template with a single
 * variable `##message##` and put its flow/template id in MSG91_FLOW_ID_GENERIC.
 */
export class Msg91SmsProvider implements SmsProvider {
  readonly name = "msg91";
  async send(to: string, body: string): Promise<SendResult> {
    const key = process.env.MSG91_AUTH_KEY;
    const flow = process.env.MSG91_FLOW_ID_GENERIC;
    if (!key || !flow) return { ok: false, error: "MSG91 is not configured", retryable: false };
    try {
      const r = await fetch("https://control.msg91.com/api/v5/flow/", {
        method: "POST",
        headers: { authkey: key, "Content-Type": "application/json", accept: "application/json" },
        body: JSON.stringify({ template_id: flow, short_url: "0", recipients: [{ mobiles: to.replace(/^\+/, ""), message: body }] }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = (await r.json().catch(() => ({}))) as { type?: string; message?: string };
      if (r.ok && data.type === "success") return { ok: true, id: data.message ?? "msg91" };
      return { ok: false, error: `MSG91 ${r.status}: ${data.message ?? "error"}`, retryable: r.status === 429 || r.status >= 500 };
    } catch (e) {
      return { ok: false, error: `MSG91 network error: ${(e as Error).message}`, retryable: true };
    }
  }
}

export function getSmsProvider(db: DB): SmsProvider {
  switch (config.smsProvider) {
    case "twilio":
      return new TwilioSmsProvider();
    case "msg91":
      return new Msg91SmsProvider();
    default:
      if (config.isProduction && process.env.ALLOW_DEMO_SMS_IN_PRODUCTION !== "true") {
        console.warn("[sms] SMS_PROVIDER=demo in production: messages are only stored locally.");
      }
      return new DemoSmsProvider(db);
  }
}
export const isDemoSms = () => config.smsProvider === "demo";
