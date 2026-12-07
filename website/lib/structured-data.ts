import { capabilities } from "./content";
import { pages } from "./pages";
import { siteOrigin } from "./site";

function serialize(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const organizationId = siteOrigin ? `${siteOrigin}/#organization` : undefined;

export const organizationSchema = serialize({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": organizationId,
  name: "NV Core",
  description: pages["/"].description,
  ...(siteOrigin && {
    url: siteOrigin,
    logo: `${siteOrigin}/brand/core/icon-512.png?v2`,
  }),
});

export const serviceSchema =
  siteOrigin &&
  serialize({
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Desenvolvimento de sites e sistemas personalizados",
    url: `${siteOrigin}/solutions`,
    description: pages["/solutions"].description,
    provider: { "@id": organizationId },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Serviços da NV Solutions",
      itemListElement: capabilities.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.description,
          url: `${siteOrigin}/solutions#${service.id}`,
        },
      })),
    },
  });
