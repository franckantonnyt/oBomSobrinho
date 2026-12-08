import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Manrope, JetBrains_Mono } from "next/font/google";
import { Attribution } from "@/components/layout/Attribution";
import { Consent } from "@/components/layout/Consent";
import { VisitCount } from "@/components/layout/VisitCount";
import { measurementEnabled } from "@/lib/analytics";
import { seo } from "@/content/seo";
import { site } from "@/content/site";
import "./globals.css";
import "./consent.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/** Site-wide defaults. Canonical, Open Graph and Twitter are set per page (see `lib/seo.ts`). */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: seo.home.title,
    template: "%s · OBS",
  },
  description: seo.home.description,
  applicationName: site.longName,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${manrope.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-bg text-fg antialiased">
        {children}
        <Attribution />
        <VisitCount />
        {measurementEnabled ? <Consent /> : null}
      </body>
    </html>
  );
}
