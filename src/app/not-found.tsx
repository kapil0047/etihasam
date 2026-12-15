import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-32 sm:px-8">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-6xl">This story isn&apos;t here.</h1>
        <Link href="/" className="btn btn-gold mt-8">
          Back to Etihasam
        </Link>
      </div>
    </PageShell>
  );
}
