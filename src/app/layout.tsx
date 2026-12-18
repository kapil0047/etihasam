import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Instrument_Sans, Instrument_Serif } from "next/font/google";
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
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap" });
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["italic"], display: "swap" });
// Small engraved labels only: not preloaded, so it never delays the hero painting.
const cinzel = Cinzel({ variable: "--font-cinzel-face", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", preload: false });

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
  themeColor: "#FAF4EC",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${instrument.variable} ${instrumentSerif.variable} ${cinzel.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Before first paint: enable reveal animations only when JavaScript runs, and mark
            reduced motion, Save-Data, ?lite=1, very low-memory devices or screens under 600px tall with `film-static`
            (the Wheel of History and the hero then stay still). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(d,n){d.classList.add('js');try{var c=n.connection||{},m=n.deviceMemory;if(matchMedia('(prefers-reduced-motion: reduce)').matches||c.saveData||/(^|[?&])lite=1/.test(location.search)||(m&&m<2)||/(^|-)2g$/.test(c.effectiveType||'')||innerHeight<600)d.classList.add('film-static')}catch(e){}})(document.documentElement,navigator)",
          }}
        />
      </head>
      <body className="min-h-dvh bg-ivory text-ink">
        <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-[100] btn btn-gold">
          Skip to content
        </a>
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
