import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/nv/site-header";
import { SiteFooter } from "@/components/nv/site-footer";
import { ScrollHistory } from "@/components/nv/scroll-history";
import { WhatsappButton } from "@/components/nv/whatsapp-button";
import { pageMetadata, siteOrigin } from "@/lib/site";
import { organizationSchema } from "@/lib/structured-data";
import { googleTagHead } from "@/lib/google-tag";
import { Tracking } from "@/components/nv/tracking";
import "./globals.css";
import "./refinements.css";
import "./commercial.css";
export const metadata: Metadata = {
  ...pageMetadata("/"),
  metadataBase: siteOrigin ? new URL(siteOrigin) : undefined,
  icons: {
    icon: [
      { url: "/favicon.ico?v2", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg?v2", type: "image/svg+xml" },
    ],
    apple: { url: "/brand/core/icon-180.png?v2", sizes: "180x180" },
  },
  robots: siteOrigin
    ? { index: true, follow: true }
    : { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="dark">
      <head dangerouslySetInnerHTML={{ __html: googleTagHead }} />
      <body>
        <Suspense fallback={null}>
          <Tracking />
        </Suspense>
        <a className="skip-link" href="#main">
          Pular para o conteúdo
        </a>
        <SiteHeader />
        <ScrollHistory />
        {children}
        <SiteFooter />
        <WhatsappButton />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: organizationSchema }}
        />
      </body>
    </html>
  );
}
