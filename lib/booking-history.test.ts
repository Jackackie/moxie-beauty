import { describe, it, expect } from "vitest";
import {
  bookingPopState,
  showsPicker,
  BOOKING_STATE_KEY,
} from "./booking-history";

describe("showsPicker", () => {
  it("lists services when nothing was chosen", () => {
    expect(showsPicker({}, 17)).toBe(true);
  });

  it("goes straight to Square when a service was chosen", () => {
    expect(showsPicker({ serviceId: "abc" }, 17)).toBe(false);
    expect(showsPicker({ variationId: "v1" }, 17)).toBe(false);
  });

  it("falls back to Square's list when there are no services to show", () => {
    expect(showsPicker({}, 0)).toBe(false);
  });
});

describe("bookingPopState", () => {
  it("closes when Back leaves the overlay's entry", () => {
    expect(bookingPopState({ __NA: true }, true)).toEqual({ open: false });
    expect(bookingPopState(null, true)).toEqual({ open: false });
  });

  it("reopens with the same service when Forward returns to it", () => {
    const state = { [BOOKING_STATE_KEY]: { serviceId: "abc", serviceName: "Lift" } };
    expect(bookingPopState(state, false)).toEqual({
      open: true,
      serviceId: "abc",
      serviceName: "Lift",
    });
  });

  it("leaves ordinary navigation to the router", () => {
    expect(bookingPopState({ __NA: true }, false)).toBeNull();
    expect(bookingPopState(null, false)).toBeNull();
  });
});
