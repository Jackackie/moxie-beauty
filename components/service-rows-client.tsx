"use client";

import { useBooking } from "@/context/BookingContext";
import DiagArrow from "./icons/DiagArrow";
import { parseBadge } from "@/lib/parse-badge";

export interface ServiceRowData {
  num: string;
  name: string;
  desc: string;
  meta: { label: string; value: string }[];
  /** Square catalog *item* ID, for the link to the service's own page */
  serviceId: string | null;
  /** Set when the service has one variation, so booking can skip to the calendar */
  variationId: string | null;
}

function ServiceRow({
  num,
  name,
  desc,
  meta,
  serviceId,
  variationId,
  isOdd,
}: ServiceRowData & { isOdd: boolean }) {
  const { openBooking } = useBooking();

  const { badge, displayName } = parseBadge(name);

  return (
    <button
      type="button"
      onClick={() =>
        openBooking(
          serviceId ?? undefined,
          displayName,
          variationId ?? undefined,
        )
      }
      className={[
        "group flex gap-7 items-start border-b border-(--line) py-9 text-(--foreground)",
        "w-full text-left cursor-pointer bg-transparent transition-all duration-300",
        "lg:odd:hover:bg-linear-to-l lg:odd:hover:from-(--bg-soft) lg:odd:hover:to-transparent",
        "lg:even:hover:bg-linear-to-r lg:even:hover:from-(--bg-soft) lg:even:hover:to-transparent",
        isOdd ? "sm:border-r sm:pr-10" : "sm:pl-10",
      ].join(" ")}
    >
      {/* Service number */}
      <span
        className="font-mono text-[11px] tracking-widest text-(--ink-mute) pt-1.5 shrink-0 tabular-nums"
        aria-hidden="true"
      >
        {num}
      </span>

      {/* Name + description + meta */}
      <span className="sr-only">Book </span>
      <div className="flex-1 min-w-0">
        {badge && (
          <span className="inline-block mb-2.5 px-2.5 py-1 rounded-full bg-(--accent)/15 text-(--accent-text) text-[10px] font-nyght-bold tracking-[0.15em] uppercase">
            {badge}
          </span>
        )}
        <h3 className="font-nyght text-[26px] lg:text-[30px] leading-tight text-(--foreground) mb-2.5 group-hover:text-(--accent) transition-all duration-300">
          {displayName}
        </h3>
        <p className="text-sm leading-relaxed text-(--ink-soft) mb-4 max-w-[46ch] text-pretty">
          {desc}
        </p>
        <div className="flex gap-4 flex-wrap">
          {meta.map(({ label, value }) => (
            <span
              key={label}
              className="text-[11px] tracking-[0.18em] uppercase text-(--ink-mute)"
            >
              {label}{" "}
              <strong className="text-(--foreground) font-medium ml-1">
                {value}
              </strong>
            </span>
          ))}
        </div>
      </div>

      {/* Diagonal arrow */}
      <span
        className="shrink-0 mt-1 w-9 h-9 rounded-full border border-(--line) flex items-center justify-center text-(--ink-soft) group-hover:border-(--accent) group-hover:text-(--accent) transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
        aria-hidden="true"
      >
        <DiagArrow />
      </span>
    </button>
  );
}

export default function ServiceRowsClient({
  services,
}: {
  services: ServiceRowData[];
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-(--line) service-hover-fade">
      {services.map((svc, i) => (
        <ServiceRow key={svc.num} {...svc} isOdd={i % 2 === 0} />
      ))}
    </div>
  );
}
