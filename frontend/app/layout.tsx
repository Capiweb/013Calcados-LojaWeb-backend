import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins, Roboto } from "next/font/google";
import ConditionalLayout from "../components/ConditionalLayout";
import { TicketProvider } from "../context/TicketContext";
import { ThemeProvider } from "../context/ThemeContext";
import "./globals.css";
// AdPixel is a client component; importing it directly creates a client boundary.
import AdPixel from "../components/AdPixel/AdPixel";
import siteConfig from "../lib/config.json";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: siteConfig.aplicacao.slogan,
    template: `%s | ${siteConfig.aplicacao.nome}`,
  },
  description: siteConfig.aplicacao.descricao,
  keywords: siteConfig.aplicacao.palavrasChave,
  authors: [{ name: siteConfig.aplicacao.nome }],
  creator: siteConfig.aplicacao.nome,
  openGraph: {
    title: siteConfig.aplicacao.slogan,
    description: siteConfig.aplicacao.descricaoBreve,
    url: siteConfig.aplicacao.url,
    siteName: siteConfig.aplicacao.nome,
    images: [siteConfig.aplicacao.logo],
    locale: siteConfig.aplicacao.idioma,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.aplicacao.nome,
    description: siteConfig.aplicacao.descricaoBreve,
    images: [siteConfig.aplicacao.logo],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/Logo.svg",
    shortcut: "/Logo.svg",
    apple: "/Logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* No-flash: apply saved theme before React hydrates */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.classList.add('dark');}catch(e){}`,
          }}
        />
        {/* Ensure favicons and touch icons use PNGs (SVG is not reliably used by iOS) */}
        <link rel="icon" type="image/png" sizes="32x32" href="/Logo_branca.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/Logo_branca.png" />
        <link rel="shortcut icon" href="/Logo_branca.png" />
        {/* Apple touch icon should be a PNG (180x180 recommended) */}
        <link rel="apple-touch-icon" sizes="180x180" href="/Logo_branca.png" />
        {/* Web App manifest for Android / modern browsers */}
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content={siteConfig.corPrimaria} />
        {/* iOS mobile web app capable */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} ${roboto.variable} antialiased`}
      >
        {/* JSON-LD Organization schema to help search engines understand the brand */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: siteConfig.aplicacao.nome,
              url: siteConfig.aplicacao.url,
              logo: `${process.env.NEXT_PUBLIC_SITE_URL || ""}${siteConfig.aplicacao.logo}`,
              sameAs: [],
            }),
          }}
        />

        <TicketProvider>
          <ThemeProvider>
            {/* Pixel de anúncios (ativado quando NEXT_PUBLIC_AD_PIXEL estiver definido) */}
            <AdPixel />
            <ConditionalLayout>
              {children}
            </ConditionalLayout>
          </ThemeProvider>
        </TicketProvider>
      </body>
    </html>
  );
}
