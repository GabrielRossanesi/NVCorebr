import type { Metadata } from "next";
import { pages, pageTitle, type PublicRoute } from "./pages";

export const siteOrigin = (() => {
  const productionOrigin =
    process.env.VERCEL_ENV === "production"
      ? "https://www.nvcore.com.br"
      : undefined;
  const value = process.env.NEXT_PUBLIC_SITE_URL || productionOrigin;
  if (!value) return undefined;
  try {
    const u = new URL(value);
    return /^https?:$/.test(u.protocol) ? u.origin : undefined;
  } catch {
    return undefined;
  }
})();

export function pageMetadata(path: PublicRoute): Metadata {
  const title = pageTitle(path);
  const { description } = pages[path];
  const url = siteOrigin ? new URL(path, siteOrigin).href : undefined;
  const brand =
    path === "/products/hub"
      ? "hub"
      : path === "/products/med"
        ? "med"
        : "core";
  const imageAlt = `Identidade visual da NV ${brand[0].toUpperCase()}${brand.slice(1)}`;
  const image = siteOrigin
    ? new URL(`/brand/${brand}/og-v3.jpg`, siteOrigin).href
    : undefined;

  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "pt_BR",
      siteName: "NV Core",
      ...(url ? { url } : {}),
      ...(image
        ? {
            images: [
              {
                url: image,
                width: 1200,
                height: 630,
                alt: imageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [{ url: image, alt: imageAlt }] } : {}),
    },
  };
}

export const publicRoutes = Object.keys(pages) as PublicRoute[];
