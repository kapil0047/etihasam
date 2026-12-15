import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaff, staffLogout } from "@/lib/staff-auth";
import { config } from "@/lib/config";

export const metadata: Metadata = { title: { default: "Staff", template: "%s · Staff · Etihasam" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const links = [
  ["/staff", "Overview"],
  ["/staff/reservations", "Reservations"],
  ["/staff/enquiries", "Enquiries"],
  ["/staff/slots", "Slots & blackouts"],
  ["/staff/venues", "Venues"],
  ["/staff/offerings", "Offerings"],
  ["/staff/notifications", "Notifications"],
  ["/staff/messages", "SMS preview"],
];

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const s = await requireStaff();
  async function logout() {
    "use server";
    await staffLogout();
    redirect("/staff/login");
  }
  return (
    <div className="min-h-dvh bg-[#f7f4ed] text-ink on-ivory">
      <header className="border-b border-ink/10 bg-ink text-ivory">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-4 px-5 py-3">
          <Link href="/staff" className="font-display text-2xl">
            Etihasam <span className="text-gold-light">Staff</span>
          </Link>
          {config.demoContent && <span className="demo-tag">Demo content on</span>}
          {config.smsProvider === "demo" && <span className="demo-tag">Demo SMS</span>}
          <span className="ml-auto text-sm text-ivory/70">{s.email}</span>
          <form action={logout}>
            <button className="btn btn-ghost !min-h-9 text-sm">Sign out</button>
          </form>
        </div>
        <nav aria-label="Staff" className="mx-auto max-w-[1400px] overflow-x-auto px-3">
          <ul className="flex gap-1 whitespace-nowrap pb-2 text-sm">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-block rounded-full px-3 py-1.5 text-ivory/80 hover:bg-white/10 hover:text-gold-light">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-[1400px] px-5 py-8">
        {children}
      </main>
    </div>
  );
}
