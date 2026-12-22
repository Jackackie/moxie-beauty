import { describe, it, expect } from "vitest";
import { bookingPopState, BOOKING_STATE_KEY } from "./booking-history";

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
