"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { track } from "@/lib/analytics";
import {
  serviceForIntent,
  serviceForPath,
  type TrackingParameters,
} from "@/lib/tracking";

function buttonLocation(link: Element): TrackingParameters["button_location"] {
  if (link.closest(".nv-menu")) return "mobile_menu";
  if (link.closest("header")) return "header";
  if (link.closest("footer")) return "footer";
  if (link.closest(".closing")) return "closing";
  if (link.closest(".page-opening, .hero, .solutions-opening")) return "hero";
  return "content";
}

export function Tracking() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const lastRoute = useRef<string | null>(null);

  useEffect(() => {
    if (lastRoute.current === routeKey) return;
    lastRoute.current = routeKey;
    track("nv_page_view");
    if (serviceForPath(pathname)) track("service_view");
  }, [pathname, routeKey]);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      // The validated form and floating WhatsApp own their events. Classify
      // every other action once, from most specific to generic CTA.
      if (!link || link.dataset.tracking === "manual" || link.closest("form"))
        return;
      const destination = new URL(link.href, window.location.href);
      const parameters: TrackingParameters = {
        button_location: buttonLocation(link),
      };
      if (destination.protocol === "mailto:") {
        track("email_click", { ...parameters, contact_method: "email" });
      } else if (destination.protocol === "tel:") {
        track("phone_click", { ...parameters, contact_method: "phone" });
      } else if (
        ["wa.me", "api.whatsapp.com", "web.whatsapp.com"].includes(
          destination.hostname,
        )
      ) {
        track("whatsapp_click", { ...parameters, contact_method: "whatsapp" });
      } else if (
        destination.origin === location.origin &&
        destination.pathname === "/contact"
      ) {
        track("contact_click", {
          ...parameters,
          contact_method: "form",
          service_name: serviceForIntent(
            destination.searchParams.get("intent") ?? "",
            destination.searchParams.get("product") ?? "",
          ),
        });
      } else if (link.matches(".button, .text-link")) {
        track("cta_click", parameters);
      }
    };
    // Capture observes mobile links before dialog unmount. Next intentionally
    // prevents the native action on SPA links; these clicks still count.
    // Validated form links own their events and are excluded above.
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
