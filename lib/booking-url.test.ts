import { describe, it, expect } from "vitest";
import { bookingUrl } from "./booking-url";
import { siteConfig } from "./site-config";

describe("bookingUrl", () => {
  it("is Square's service list when no service is chosen", () => {
    expect(bookingUrl()).toBe(siteConfig.bookingUrl);
  });

  it("is the service page when the variation is unknown", () => {
    expect(bookingUrl("ITEM1")).toBe(`${siteConfig.bookingUrl}/ITEM1`);
  });

  it("is the calendar with the service pre-filled when the variation is known", () => {
    const url = new URL(bookingUrl("ITEM1", "VAR1"));
    expect(url.pathname).toBe(
      new URL(siteConfig.bookingUrl).pathname.replace(/services$/, "availability"),
    );
    expect(JSON.parse(url.searchParams.get("rebooking")!)).toEqual([
      { variation_token: "VAR1" },
    ]);
  });
});
