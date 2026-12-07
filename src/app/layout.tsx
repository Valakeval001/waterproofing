import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { absoluteUrl } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: {
    default: "Vala Waterproofing | Waterproofing & Roofing Contractor in Mumbai",
    template: "%s | Vala Waterproofing",
  },
  description:
    "Mumbai-based waterproofing and roofing contractor: terrace, brickbat coba, roof and basement waterproofing, protective and thermal coatings, damp proofing, metal roofing and clay tiles.",
  applicationName: "Vala Waterproofing",
  openGraph: {
    siteName: "Vala Waterproofing",
    locale: "en_IN",
    type: "website",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0B1C3F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* Opt into scroll-reveal only when JS runs, before first paint (no flash, no hidden content without JS). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js-reveal')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
