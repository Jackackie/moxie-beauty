export interface BookingTarget {
  serviceId?: string;
  serviceName?: string;
  variationId?: string;
  /** Chosen from the overlay's own service list, so it can offer a way back */
  fromPicker?: boolean;
}

/** Whether the overlay should show its service list instead of Square. */
export function showsPicker(
  target: BookingTarget,
  serviceCount: number,
): boolean {
  return serviceCount > 0 && !target.serviceId && !target.variationId;
}

/** Key the booking overlay uses inside `history.state`. */
export const BOOKING_STATE_KEY = "moxieBooking";

export type BookingState =
  | { open: false }
  | ({ open: true } & BookingTarget);

/**
 * What a `popstate` means for the booking overlay, given the state of the
 * entry being arrived at and whether we're leaving the overlay's own entry.
 * `null` means it isn't ours and the router should handle it.
 */
export function bookingPopState(
  state: unknown,
  leavingBookingEntry: boolean,
): BookingState | null {
  const target = (state as { [BOOKING_STATE_KEY]?: BookingTarget } | null)?.[
    BOOKING_STATE_KEY
  ];
  if (target) return { open: true, ...target };
  return leavingBookingEntry ? { open: false } : null;
}
