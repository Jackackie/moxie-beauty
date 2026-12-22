import { siteConfig } from "./site-config";

/**
 * Where the booking overlay's frame should point.
 *
 * Square opens a new tab from every service-picking screen when it's framed, so
 * with a variation ID we skip those and open the calendar with the service
 * already chosen. `rebooking` isn't a documented parameter: if Square stops
 * honouring it, or rejects the ID, the visitor gets the service list instead.
 */
export function bookingUrl(serviceId?: string, variationId?: string): string {
  if (variationId) {
    const url = new URL("availability", siteConfig.bookingUrl);
    url.searchParams.set(
      "rebooking",
      JSON.stringify([{ variation_token: variationId }]),
    );
    return url.href;
  }
  return serviceId
    ? `${siteConfig.bookingUrl}/${serviceId}`
    : siteConfig.bookingUrl;
}
