import { Suspense } from "react";
import type { Metadata } from "next";
import { Archivo, Manrope, Source_Sans_3 } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { FOOTER_LINKS, NAV_LINKS, SITE_INFO } from "@/data/home";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo",
  display: "swap",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-source-sans-3",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hydro Engineering and Management Service Pvt. Ltd. (HEMS) — Nepal",
  description:
    "Established in 2017, Hydro Engineering and Management Service Pvt. Ltd. delivers civil, hydraulic, and watershed engineering across Nepal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${sourceSans3.variable} ${manrope.variable} antialiased`}
    >
      <body className="bg-background text-body-text font-body antialiased min-h-screen flex flex-col">
        <Suspense fallback={<div className="h-[116px] bg-background border-b border-outline-variant" />}>
          <Navbar siteInfo={SITE_INFO} links={NAV_LINKS} />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer siteInfo={SITE_INFO} links={FOOTER_LINKS} />
      </body>
    </html>
  );
}
