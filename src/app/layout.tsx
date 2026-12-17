import type { Metadata, Viewport } from "next";
import Script from "next/script";
import {
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import JsonLd from "@/components/seo/JsonLd";
import { plain, safeDb } from "@/lib/mongodb";
import Contact from "@/models/Contact";
import NavbarModel from "@/models/Navbar";
import Hero from "@/models/Hero";
import { buildSiteGraph } from "@/lib/jsonld";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl, normalizeDescription } from "@/lib/seo";

// Self-hosted fonts (no render-blocking third-party stylesheet, no layout shift).
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument",
});

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#141414" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const icons: any[] = [];
  const navbar = await safeDb(
    async () => plain(await NavbarModel.findOne({}).lean()) as any,
    null
  );
  if (navbar) {
    if (navbar.imageUrl) {
      icons.push({
        url: navbar.imageUrl,
        media: "(prefers-color-scheme: light)",
      });
    }
    if (navbar.darkImageUrl) {
      icons.push({
        url: navbar.darkImageUrl,
        media: "(prefers-color-scheme: dark)",
      });
    }
    if (!navbar.imageUrl && navbar.darkImageUrl) {
      icons.push({ url: navbar.darkImageUrl });
    } else if (navbar.imageUrl && !navbar.darkImageUrl) {
      icons.push({ url: navbar.imageUrl });
    }
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: `%s | ${SITE_NAME}`,
      default: `${SITE_NAME} — Full-Stack Developer Portfolio`,
    },
    description: normalizeDescription(DEFAULT_DESCRIPTION),
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    keywords: [
      "Muhammad Qomarudin",
      "Developer Portfolio",
      "Full-stack developer",
      "Web Developer",
      "Frontend Developer",
      "Backend Developer",
      "React Developer",
      "Next.js Developer",
      "Node.js Developer",
      "Express.js Developer",
      "MongoDB Developer",
      "PostgreSQL Developer",
      "MySQL Developer",
      "Golang Developer",
      "Portfolio",
    ],
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: SITE_URL,
      title: `${SITE_NAME} — Full-Stack Developer Portfolio`,
      description: normalizeDescription(DEFAULT_DESCRIPTION),
      images: [
        {
          url: absoluteUrl("/api/og"),
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Full-Stack Developer Portfolio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_NAME} — Full-Stack Developer Portfolio`,
      description: normalizeDescription(DEFAULT_DESCRIPTION),
      images: [
        {
          url: absoluteUrl("/api/og"),
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Full-Stack Developer Portfolio`,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: icons.length > 0 ? { icon: icons } : { icon: "/faviconn.ico" },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [contact, navbar, hero] = await safeDb(
    async () =>
      Promise.all([
        Contact.findOne({}).lean(),
        NavbarModel.findOne({}).lean(),
        Hero.findOne({}).lean(),
      ]),
    [null, null, null] as const
  );
  const contactData: any = plain(contact) || {};
  const navbarData: any = plain(navbar) || {};
  const heroData: any = plain(hero) || {};

  const siteGraph = buildSiteGraph({
    contact: contactData,
    logoUrl: navbarData?.imageUrl || undefined,
    name: heroData?.name || SITE_NAME,
    description: normalizeDescription(heroData?.tagline || DEFAULT_DESCRIPTION),
    imageUrl: heroData?.imageUrl || undefined,
    roles: heroData?.roles,
  });

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrains.variable} ${instrument.variable}`}
    >
      <head>
        {/* LCP image preload — hero portrait is the largest above-the-fold image. */}
        {heroData?.imageUrl && (
          <link
            rel="preload"
            as="image"
            href={heroData.imageUrl}
            fetchPriority="high"
          />
        )}
        {/* Google Tag Manager */}
        {GTM_ID && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
        {/* Google Analytics */}
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </head>
      <body className="bg-background text-foreground antialiased min-h-screen flex flex-col font-sans transition-colors duration-300">
        <JsonLd data={siteGraph} />
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <LayoutWrapper navbarData={navbarData} contactData={contactData}>
            {children}
          </LayoutWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
