import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { FindBooking } from "@/components/booking/FindBooking";

export const metadata: Metadata = { title: "Find your booking", robots: { index: false } };

export default function FindPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-dvh bg-ivory text-ink on-ivory">
        <div className="mx-auto max-w-[560px] px-5 py-12 sm:px-8">
          <p className="eyebrow">Manage a booking</p>
          <h1 className="mt-2 text-4xl">Find your booking</h1>
          <p className="mt-3 text-ink/75">For your security we verify your mobile number by SMS and ask for the booking reference.</p>
          <div className="mt-8">
            <FindBooking />
          </div>
        </div>
      </main>
    </>
  );
}
