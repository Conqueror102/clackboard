import type { Metadata } from "next";
import { JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";
import "./redesign.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const socialTitle = "Clackboard — Good to type on. Easy to care for.";
const socialDescription = "26 recorded keyboard sounds and a cleaning lock. Free and open source for macOS, Windows and Linux.";
const socialImage = {
  url: "https://clackboard-8zb.pages.dev/og-clackboard-v1.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Clackboard — Good to type on. Easy to care for. Colourful mechanical keycaps, a switch and a cleaning cloth on black.",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://clackboard-8zb.pages.dev"),
  title: "Clackboard — keyboard sounds & a fresh start",
  description:
    "Recorded mechanical keyboard sounds and a cleaning lock, together in your menu bar. 26 switches. Free and open source for macOS, Windows and Linux.",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Clackboard",
    title: socialTitle,
    description: socialDescription,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description: socialDescription,
    images: [{ url: socialImage.url, alt: socialImage.alt }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
