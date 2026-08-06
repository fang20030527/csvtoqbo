import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import { headers } from "next/headers";
import Script from "next/script";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");

  return {
    metadataBase: new URL(`${protocol}://${host}`),
    title: "Convert CSV to QBO Free — No Upload, Browser-Based Converter",
    description:
      "Convert bank and credit-card CSV files into QuickBooks-ready QBO files privately in your browser.",
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
    openGraph: {
      title: "csvtoqbo — CSV in. QBO out. Nothing stored.",
      description:
        "Convert bank and credit-card CSVs privately in your browser.",
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: "csvtoqbo private CSV to QBO converter",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "csvtoqbo — CSV in. QBO out. Nothing stored.",
      description:
        "Convert bank and credit-card CSVs privately in your browser.",
      images: ["/og.png"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-P71NRCCPBS"
        />
        <Script id="google-analytics">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-P71NRCCPBS');
          `}
        </Script>
      </head>
      <body className={`${instrumentSans.variable} ${newsreader.variable}`}>
        {children}
      </body>
    </html>
  );
}
