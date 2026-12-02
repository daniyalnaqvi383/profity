import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { getSettings } from "@/lib/data";
import "./globals.css";

const bricolage = localFont({
  src: "../fonts/bricolage.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const sourceSerif = localFont({
  src: [
    { path: "../fonts/source-serif.woff2", style: "normal", weight: "200 900" },
    { path: "../fonts/source-serif-italic.woff2", style: "italic", weight: "200 900" },
  ],
  variable: "--font-source-serif",
  display: "swap",
});

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const noindexSite = s.noindexSite === "1";
  return {
    metadataBase: new URL(s.siteUrl),
    title: {
      default: `${s.siteName} ${s.titleSeparator} ${s.tagline}`,
      template: `%s ${s.titleSeparator} ${s.siteName}`,
    },
    description: s.siteDescription,
    applicationName: s.siteName,
    alternates: {
      types: { "application/rss+xml": [{ url: "/feed.xml", title: `${s.siteName} RSS feed` }] },
    },
    openGraph: {
      type: "website",
      siteName: s.siteName,
      locale: (s.language || "en-US").replace("-", "_"),
      title: s.siteName,
      description: s.siteDescription,
      images: [s.defaultOgImage || "/og/site"],
    },
    twitter: {
      card: "summary_large_image",
      site: s.twitterHandle ? `@${s.twitterHandle.replace(/^@/, "")}` : undefined,
    },
    robots: noindexSite
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        },
    verification: {
      google: s.googleVerification || undefined,
      yandex: s.yandexVerification || undefined,
      other: {
        ...(s.bingVerification ? { "msvalidate.01": s.bingVerification } : {}),
        ...(s.pinterestVerification ? { "p:domain_verify": s.pinterestVerification } : {}),
      },
    },
    icons: {
      icon: [
        { url: "/favicon-32x32.png?v=3", sizes: "32x32", type: "image/png" },
        { url: "/icon.png?v=3", sizes: "192x192", type: "image/png" },
        { url: "/favicon.ico?v=3", sizes: "any" },
      ],
      shortcut: "/favicon.ico?v=3",
      apple: "/apple-touch-icon.png?v=3",
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0e5e6f",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const s = await getSettings();
  const ga = s.googleAnalyticsId.trim();
  const gtm = /^GTM-[A-Z0-9]+$/i.test(s.gtmId.trim()) ? s.gtmId.trim() : "";
  return (
    <html lang={s.language || "en"} className={`${bricolage.variable} ${sourceSerif.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col">
        {gtm ? (
          <noscript>
            <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtm}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
          </noscript>
        ) : null}
        {children}
        {gtm ? (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
          </Script>
        ) : null}
        {ga && /^G-[A-Z0-9]+$/i.test(ga) ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
