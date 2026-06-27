import type { Metadata } from "next";
import { Poppins, Open_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Providers from "@/components/shared/Providers";
import { BRAND } from "@/lib/branding";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-heading",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["italic"],
  variable: "--font-accent",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — Expert Physiotherapy, Wherever You Are`,
  description:
    "Find verified physiotherapists, book online or home consultations, browse free treatment protocols, and use free AI chatbots for instant exercise guidance.",
  keywords: [
    "physiotherapy",
    "physio",
    "Your Relief Physio",
    "online consultation",
    "home physiotherapy",
    "Pakistan",
    "YRP",
  ],
  openGraph: {
    title: BRAND.name,
    description: "Expert Physiotherapy, Wherever You Are",
    type: "website",
    images: [{ url: BRAND.logo }],
  },
  icons: {
    icon: BRAND.logo,
    apple: BRAND.logo,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(poppins.variable, openSans.variable, playfair.variable)}>
      <body className="font-sans antialiased bg-[var(--color-cream)] text-[var(--color-shadow-navy)]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
