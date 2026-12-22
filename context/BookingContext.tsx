"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import BookingOverlay from "@/components/booking-overlay";
import {
  bookingPopState,
  BOOKING_STATE_KEY,
  type BookingState,
  type BookingTarget,
} from "@/lib/booking-history";
import type { PickerService } from "@/lib/booking-picker";

interface BookingContextType {
  openBooking: (
    serviceId?: string,
    serviceName?: string,
    variationId?: string,
  ) => void;
}

const BookingContext = createContext<BookingContextType | null>(null);

export function BookingProvider({
  children,
  services,
}: {
  children: ReactNode;
  services: PickerService[];
}) {
  const [booking, setBooking] = useState<BookingState>({ open: false });
  // What the overlay shows. Kept after closing so it doesn't change mid fade-out
  const [target, setTarget] = useState<BookingTarget>({});
  // True while the browser's current history entry is the one the overlay pushed
  const onBookingEntry = useRef(false);

  const apply = useCallback((next: BookingState) => {
    setBooking(next);
    if (next.open) setTarget(next);
  }, []);

  useEffect(() => {
    // Loaded on the overlay's own entry — a reload, or Back from Square after
    // its frame navigated the whole page. Put the overlay back.
    const restored = bookingPopState(window.history.state, false);
    onBookingEntry.current = restored !== null;
    // A timer, not rAF: rAF can stall in a tab that isn't painting and then
    // reopen the overlay after the visitor has already left it.
    const restoreTimer = restored
      ? window.setTimeout(() => apply(restored))
      : undefined;

    const onPopState = (e: PopStateEvent) => {
      const next = bookingPopState(e.state, onBookingEntry.current);
      if (!next) return;
      // Same URL on both sides: keep Next.js and next-view-transitions out of
      // it, or the page freezes for 2s waiting for a route change.
      e.stopImmediatePropagation();
      onBookingEntry.current = next.open;
      apply(next);
    };

    // Capture phase, so this runs before the router's own listeners
    window.addEventListener("popstate", onPopState, true);
    return () => {
      window.clearTimeout(restoreTimer);
      window.removeEventListener("popstate", onPopState, true);
    };
  }, [apply]);

  const openBooking = (
    serviceId?: string,
    serviceName?: string,
    variationId?: string,
  ) => {
    const next = { serviceId, serviceName, variationId };
    if (!onBookingEntry.current) {
      window.history.pushState({ [BOOKING_STATE_KEY]: next }, "");
      onBookingEntry.current = true;
    }
    apply({ open: true, ...next });
  };

  // Moving between the service list and a service stays on the same history
  // entry, so Back still closes the overlay
  const showInOverlay = (next: BookingTarget) => {
    window.history.replaceState({ [BOOKING_STATE_KEY]: next }, "");
    apply({ open: true, ...next });
  };

  const closeBooking = useCallback(() => {
    setBooking({ open: false });
    if (!onBookingEntry.current) return;
    // Square's iframe adds its own history entries, so history.back() may only
    // step back inside it. The Navigation API steps back the page itself.
    if (window.navigation?.canGoBack) window.navigation.back();
    else window.history.back();
  }, []);

  return (
    <BookingContext.Provider value={{ openBooking }}>
      {children}
      <BookingOverlay
        isOpen={booking.open}
        onClose={closeBooking}
        serviceId={target.serviceId}
        serviceName={target.serviceName}
        variationId={target.variationId}
        fromPicker={target.fromPicker}
        services={services}
        onPickService={(service) =>
          showInOverlay({
            serviceId: service.serviceId,
            serviceName: service.name,
            variationId: service.variationId ?? undefined,
            fromPicker: true,
          })
        }
        onShowServices={() => showInOverlay({})}
      />
    </BookingContext.Provider>
  );
}

export function useBooking(): BookingContextType {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return ctx;
}
