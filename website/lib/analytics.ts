import {
  pushTrackingEvent,
  serviceForIntent,
  type TrackingEvent,
  type TrackingParameters,
} from "./tracking";

export type AnalyticsEvent =
  | TrackingEvent
  | "product_view"
  | "solution_view"
  | "contact_start"
  | "whatsapp_open"
  | "product_cta"
  | "navigation";
export function track(
  event: AnalyticsEvent,
  properties: Record<string, string | undefined> = {},
) {
  if (typeof window !== "undefined") {
    // Preserve the existing local integration; only approved events/fields
    // cross into Google's data layer. Legacy events remain local.
    window.dispatchEvent(
      new CustomEvent("nv:analytics", { detail: { event, properties } }),
    );
    if (event === "whatsapp_open") {
      pushTrackingEvent("whatsapp_click", {
        button_location:
          properties.source === "contact_form"
            ? "contact_form"
            : "floating_button",
        contact_method: "whatsapp",
        service_name: serviceForIntent(
          properties.intent ?? "",
          properties.product ?? "",
        ),
      });
    } else {
      pushTrackingEvent(
        event as TrackingEvent,
        properties as TrackingParameters,
      );
    }
  }
}
