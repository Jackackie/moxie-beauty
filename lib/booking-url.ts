import { siteConfig } from "./site-config";

/**
 * Where the booking overlay's frame should point.
 *
 * Square opens a new tab from every service-picking screen when it's framed, so
 * with a variation ID we skip those and open the calendar with the service
 * already chosen.
 *
 * Square saves the visitor's basket and keeps it when it rejects `rebooking`
 * (for example a service that isn't bookable online), which would show the
 * previous service's calendar. `team_member_id` makes it empty the basket
 * first, so a rejected ID lands on the service list. It doesn't limit who the
 * visitor can book with. Neither parameter is documented by Square.
 */
export function bookingUrl(serviceId?: string, variationId?: string): string {
  if (variationId) {
    const url = new URL("availability", siteConfig.bookingUrl);
    url.searchParams.set(
      "rebooking",
      JSON.stringify([{ variation_token: variationId }]),
    );
    url.searchParams.set("team_member_id", siteConfig.squareOwnerTeamMemberId);
    return url.href;
  }
  return serviceId
    ? `${siteConfig.bookingUrl}/${serviceId}`
    : siteConfig.bookingUrl;
}
