export const trackingEvents = [
  "whatsapp_click",
  "generate_lead",
  "contact_click",
  "quote_request",
  "email_click",
  "phone_click",
  "service_view",
  "cta_click",
  "nv_page_view",
] as const;
export type TrackingEvent = (typeof trackingEvents)[number];

const services = [
  "NV Solutions",
  "NV Hub",
  "NV Med",
  "NV Lex",
  "Software",
  "CRM / ERP",
  "Web",
  "APIs & integrações",
  "Automações",
  "Ideia de produto",
] as const;
const locations = [
  "header",
  "mobile_menu",
  "footer",
  "hero",
  "closing",
  "content",
  "floating_button",
  "contact_form",
] as const;
const methods = ["whatsapp", "email", "phone", "form"] as const;
export type TrackingParameters = {
  service_name?: (typeof services)[number];
  button_location?: (typeof locations)[number];
  contact_method?: (typeof methods)[number];
};

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// Fixed public routes and titles prevent user input, arbitrary URLs and query
// strings from becoming event parameters (including on unknown/404 routes).
const pages: Record<
  string,
  { title: string; service?: TrackingParameters["service_name"] }
> = {
  "/": { title: "NV Core | Produtos próprios. Engenharia sob medida." },
  "/solutions": {
    title: "NV Solutions | Engenharia para o seu negócio — NV Core",
    service: "NV Solutions",
  },
  "/products": { title: "Produtos | Ecossistema NV — NV Core" },
  "/products/hub": {
    title: "NV Hub | Produto próprio da NV Core — NV Core",
    service: "NV Hub",
  },
  "/products/med": {
    title: "NV Med | Tecnologia para saúde — NV Core",
    service: "NV Med",
  },
  "/products/lex": {
    title: "NV Lex | Tecnologia para o jurídico — NV Core",
    service: "NV Lex",
  },
  "/projects": { title: "Projetos | O trabalho da NV Core — NV Core" },
  "/about": { title: "A empresa | Design, produto e engenharia — NV Core" },
  "/contact": { title: "Contato | Vamos construir juntos — NV Core" },
};

export function serviceForPath(path: string) {
  return Object.hasOwn(pages, path) ? pages[path].service : undefined;
}

export function serviceForIntent(
  intent: string,
  product = "",
): TrackingParameters["service_name"] | undefined {
  if (intent === "product") return serviceForPath(`/products/${product}`);
  const names: Record<string, TrackingParameters["service_name"]> = {
    software: "Software",
    "crm-erp": "CRM / ERP",
    web: "Web",
    integrations: "APIs & integrações",
    automation: "Automações",
    idea: "Ideia de produto",
  };
  return Object.hasOwn(names, intent) ? names[intent] : undefined;
}

export function pushTrackingEvent(
  event: TrackingEvent,
  parameters: TrackingParameters = {},
) {
  if (typeof window === "undefined" || !trackingEvents.includes(event)) return;
  const pathname = window.location.pathname;
  const knownPage = Object.hasOwn(pages, pathname)
    ? pages[pathname]
    : undefined;
  const pagePath = knownPage ? pathname : "/404";
  const payload = {
    event,
    page_path: pagePath,
    page_title: knownPage?.title ?? "Página não encontrada — NV Core",
    // Never forward search, hash, href, referrer, link text or form contents.
    page_location: `${window.location.origin}${pagePath}`,
    // Clear optional keys on every push: GTM's data model persists old values.
    service_name: services.includes(parameters.service_name!)
      ? parameters.service_name
      : (knownPage?.service ?? null),
    button_location: locations.includes(parameters.button_location!)
      ? parameters.button_location
      : null,
    contact_method: methods.includes(parameters.contact_method!)
      ? parameters.contact_method
      : null,
  };
  try {
    (window.dataLayer = window.dataLayer || []).push(payload);
  } catch {
    // Analytics must never interrupt a commercial action if a vendor fails.
  }
}
