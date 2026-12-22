import {
  formatDuration,
  lowestPrice,
  prefillVariationId,
  primaryDuration,
  type SquareService,
} from "./square";

/**
 * One row in the booking overlay's service list. Built on the server, so the
 * browser never imports the Square SDK; client code imports only this type.
 */
export interface PickerService {
  serviceId: string;
  name: string;
  description: string;
  price: string;
  duration: string;
  variationId: string | null;
}

/** Worded like Square's own list, so the calendar that follows matches. */
function pickerPrice(cents: number | null, hasRange: boolean): string {
  if (cents == null) return "Ask us";
  const price = cents === 0 ? "Free" : `$${(cents / 100).toFixed(2)}`;
  return hasRange ? `From ${price}` : price;
}

export function toPickerServices(services: SquareService[]): PickerService[] {
  return services.map((svc) => ({
    serviceId: svc.id,
    name: svc.name,
    description: svc.description,
    price: pickerPrice(
      lowestPrice(svc.variations),
      new Set(svc.variations.map((v) => v.priceCents)).size > 1,
    ),
    duration: formatDuration(primaryDuration(svc.variations)),
    variationId: prefillVariationId(svc.variations),
  }));
}
