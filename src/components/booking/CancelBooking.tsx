"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export function CancelBooking({ token, reference }: { token: string; reference: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function cancel() {
    setBusy(true);
    setErr(null);
    const r = await fetch("/api/bookings/cancel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!data.ok) {
      setErr(data.error ?? "Could not cancel. Please try again.");
      return;
    }
    dlg.current?.close();
    router.refresh();
  }

  return (
    <div className="mt-8">
      <button type="button" className="btn border border-[#582b35]/40 text-[#582b35] hover:bg-[#f3e4e6]" onClick={() => dlg.current?.showModal()}>
        Cancel this booking
      </button>
      <dialog ref={dlg} aria-labelledby="cancel-h" className="m-auto w-[min(92vw,440px)] rounded-xl bg-ivory p-6 text-ink backdrop:bg-black/60">
        <h2 id="cancel-h" className="font-display text-3xl">
          Cancel {reference}?
        </h2>
        <p className="mt-2 text-sm text-ink/75">Your places will be released for other guests. This can&apos;t be undone.</p>
        {err && (
          <p role="alert" className="mt-3 rounded-md bg-[#f3e4e6] px-3 py-2 text-sm text-[#582b35]">
            {err}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="btn border border-ink/20" onClick={() => dlg.current?.close()} autoFocus>
            Keep booking
          </button>
          <button type="button" className="btn bg-[#582b35] text-white" onClick={cancel} disabled={busy}>
            {busy ? "Cancelling…" : "Yes, cancel"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
