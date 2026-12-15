import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { brand } from "@/content/site";
import { RevealObserver } from "@/components/RevealObserver";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});
const dmSans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"], display: "swap" });

const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Etihasam — Step Into History", template: "%s · Etihasam" },
  description: brand.description,
  applicationName: "Etihasam",
  openGraph: {
    type: "website",
    siteName: "Etihasam",
    title: "Etihasam — Step Into History",
    description: "Put on the headset and walk into India's history. Cinematic mixed-reality experiences by Etihasam. Now screening: The Legacy of Maharana.",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "Etihasam — Step Into History" }],
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#08141F",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${dmSans.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Enables reveal animations only when JavaScript runs; content stays visible without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh bg-navy text-text">
        <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-[100] btn btn-gold">
          Skip to content
        </a>
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
