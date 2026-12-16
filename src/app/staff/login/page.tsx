import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStaff, staffLogin } from "@/lib/staff-auth";
import { clientIp } from "@/lib/request";
import { LogoPlaque } from "@/components/Logo";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StaffLogin({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (await getStaff()) redirect("/staff");
  const { e } = await searchParams;
  async function login(fd: FormData) {
    "use server";
    const r = await staffLogin(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""), await clientIp());
    if (!r.ok) redirect(`/staff/login?e=${encodeURIComponent(r.error)}`);
    redirect("/staff");
  }
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-ivory px-5 text-ink on-ivory">
      <form action={login} className="w-full max-w-sm space-y-5 rounded-xl bg-white p-8 shadow-sm">
        <LogoPlaque size="sm" />
        <h1 className="font-display text-3xl">Staff sign in</h1>
        {e && (
          <p role="alert" className="rounded-md bg-[#f3e4e6] px-3 py-2 text-sm text-[#57252d]">
            {e}
          </p>
        )}
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="username" required className="field" />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
        </div>
        <button className="btn btn-ink w-full">Sign in</button>
      </form>
    </main>
  );
}
