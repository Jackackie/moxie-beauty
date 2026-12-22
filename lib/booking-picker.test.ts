import { describe, it, expect } from "vitest";
import { toPickerServices } from "./booking-picker";
import type { ServiceVariation, SquareService } from "./square";

function makeVariation(
  overrides: Partial<ServiceVariation> = {},
): ServiceVariation {
  return {
    id: "var-1",
    name: "Regular",
    priceCents: 17500,
    durationMs: 7_200_000,
    availableForBooking: true,
    ...overrides,
  };
}

function makeService(overrides: Partial<SquareService> = {}): SquareService {
  return {
    id: "svc-1",
    name: "Signature Set",
    description: "A soft set.",
    categoryId: null,
    categoryName: "",
    variations: [makeVariation()],
    ...overrides,
  };
}

describe("toPickerServices", () => {
  it("words price and duration the way Square's list does", () => {
    expect(toPickerServices([makeService()])).toEqual([
      {
        serviceId: "svc-1",
        name: "Signature Set",
        description: "A soft set.",
        price: "$175.00",
        duration: "2 hr",
        variationId: "var-1",
      },
    ]);
  });

  it("calls a zero price Free", () => {
    const [row] = toPickerServices([
      makeService({ variations: [makeVariation({ priceCents: 0 })] }),
    ]);
    expect(row.price).toBe("Free");
  });

  it("asks the client to ask when there is no price", () => {
    const [row] = toPickerServices([
      makeService({ variations: [makeVariation({ priceCents: null })] }),
    ]);
    expect(row.price).toBe("Ask us");
  });

  it("leaves the choice to Square when there are several options", () => {
    const [row] = toPickerServices([
      makeService({
        variations: [
          makeVariation({ id: "a", priceCents: 4500 }),
          makeVariation({ id: "b", priceCents: 6000 }),
        ],
      }),
    ]);
    expect(row.price).toBe("From $45.00");
    expect(row.variationId).toBeNull();
  });

  it("keeps the catalog order", () => {
    const rows = toPickerServices([
      makeService({ id: "z", name: "Zed" }),
      makeService({ id: "a", name: "Ay" }),
    ]);
    expect(rows.map((r) => r.serviceId)).toEqual(["z", "a"]);
  });
});
