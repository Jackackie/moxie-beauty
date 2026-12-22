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
} from "@/lib/booking-history";

interface BookingContextType {
  openBooking: (
    serviceId?: string,
    serviceName?: string,
    variationId?: string,
  ) => void;
}

const BookingContext = createContext<BookingContextType | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [booking, setBooking] = useState<BookingState>({ open: false });
  // True while the browser's current history entry is the one the overlay pushed
  const onBookingEntry = useRef(false);

  useEffect(() => {
    // Loaded on the overlay's own entry — a reload, or Back from Square after
    // its frame navigated the whole page. Put the overlay back.
    const restored = bookingPopState(window.history.state, false);
    onBookingEntry.current = restored !== null;
    // A timer, not rAF: rAF can stall in a tab that isn't painting and then
    // reopen the overlay after the visitor has already left it.
    const restoreTimer = restored
      ? window.setTimeout(() => setBooking(restored))
      : undefined;

    const onPopState = (e: PopStateEvent) => {
      const next = bookingPopState(e.state, onBookingEntry.current);
      if (!next) return;
      // Same URL on both sides: keep Next.js and next-view-transitions out of
      // it, or the page freezes for 2s waiting for a route change.
      e.stopImmediatePropagation();
      onBookingEntry.current = next.open;
      setBooking(next);
    };

    // Capture phase, so this runs before the router's own listeners
    window.addEventListener("popstate", onPopState, true);
    return () => {
      window.clearTimeout(restoreTimer);
      window.removeEventListener("popstate", onPopState, true);
    };
  }, []);

  const openBooking = (
    serviceId?: string,
    serviceName?: string,
    variationId?: string,
  ) => {
    const target = { serviceId, serviceName, variationId };
    if (!onBookingEntry.current) {
      window.history.pushState({ [BOOKING_STATE_KEY]: target }, "");
      onBookingEntry.current = true;
    }
    setBooking({ open: true, ...target });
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
        serviceId={booking.open ? booking.serviceId : undefined}
        serviceName={booking.open ? booking.serviceName : undefined}
        variationId={booking.open ? booking.variationId : undefined}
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
