"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import type { PickerService } from "@/lib/booking-picker";
import { bookingUrl } from "@/lib/booking-url";

interface BookingPickerProps {
  services: PickerService[];
  onPick: (service: PickerService) => void;
  /** Row to return focus and scroll position to after "All services" */
  focusServiceId?: string;
}

/*
 * Colors, font and spacing copy Square's booking list rather than the site
 * theme: this list hands off to Square's white calendar and should read as one
 * flow, in light and dark mode alike.
 */
const SQUARE_FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export default function BookingPicker({
  services,
  onPick,
  focusServiceId,
}: BookingPickerProps) {
  const focusRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    focusRef.current?.focus();
  }, []);

  return (
    <div
      className="h-full overflow-y-auto overscroll-contain bg-white text-black/90"
      style={{ fontFamily: SQUARE_FONT }}
    >
      <Image
        src="/images/booking-logo.jpg"
        alt=""
        width={48}
        height={48}
        className="mx-4 my-2 rounded-xl"
      />

      <div className="grid grid-cols-1 items-start justify-center gap-8 px-4 pt-2 pb-12 min-[721px]:grid-cols-[minmax(0,608px)_minmax(220px,352px)]">
        <section aria-label="Services">
          <ul className="divide-y divide-[#f3f4f6]">
            {services.map((service) => (
              <li key={service.serviceId}>
                <button
                  type="button"
                  ref={
                    service.serviceId === focusServiceId ? focusRef : undefined
                  }
                  onClick={() => onPick(service)}
                  className="block w-full cursor-pointer py-4 text-left"
                >
                  <span className="mb-0.5 block text-base/6 font-medium">
                    {service.name}
                  </span>
                  {service.description && (
                    <span className="line-clamp-2 text-sm/[22px] text-black/55">
                      {service.description}
                    </span>
                  )}
                  <span className="block text-sm/[22px] text-[#1a1a1a]">
                    {service.price}
                    {service.duration && (
                      <>
                        <span className="px-2" aria-hidden="true">
                          ·
                        </span>
                        {service.duration}
                      </>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="min-[721px]:sticky min-[721px]:top-2">
          <p className="text-[19px]/[26px] font-bold">Appointment summary</p>
          <p className="my-4 rounded-md border border-black/5 p-4">
            No services added yet
          </p>
          <a
            href={bookingUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-black/5 font-semibold hover:bg-black/10"
          >
            <ExternalLink size={14} aria-hidden="true" />
            Book multiple services
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </aside>
      </div>
    </div>
  );
}
