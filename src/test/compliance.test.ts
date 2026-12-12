import { describe, expect, it } from "vitest";
import { findProhibited, isTestimonialPublic } from "@/lib/compliance";
import { sipFV, incomeTax } from "@/lib/finance";
import { isBookableDay, slotsFor } from "@/lib/booking";

describe("prohibited terms", () => {
  it.each(["guaranteed", "assured", "double", "high returns", "best fund", "risk-free", "profit", "top-performing", "no risk", "tax-free returns", "double your money"])(
    "flags %s",
    (term) => {
      expect(findProhibited(`This gave me ${term} last year`)).toContain(term);
    },
  );
  it("passes compliant wording", () => {
    expect(findProhibited("Finzen helped me start a SIP and explained the paperwork patiently.")).toEqual([]);
  });
});

describe("testimonial visibility", () => {
  it("shows only with consent and approval", () => {
    expect(isTestimonialPublic({ consent_received: true, approved: true })).toBe(true);
    expect(isTestimonialPublic({ consent_received: true, approved: false })).toBe(false);
    expect(isTestimonialPublic({ consent_received: false, approved: true })).toBe(false);
  });
});

describe("calculator maths", () => {
  it("SIP of 10,000 at 12% for 10 years", () => {
    expect(Math.round(sipFV(10000, 12, 10))).toBe(2323391);
  });
  it("no tax up to the new-regime rebate limit", () => {
    expect(incomeTax(1275000, "new")).toBe(0);
  });
});

describe("booking", () => {
  const cfg = { start: "10:00", end: "18:00", days: [1, 2, 3, 4, 5, 6], holidays: ["2026-12-25"] };
  it("offers 30-minute slots within working hours", () => {
    const slots = slotsFor(cfg);
    expect(slots[0]).toBe("10:00");
    expect(slots[1]).toBe("10:30");
    expect(slots.at(-1)).toBe("17:30");
  });
  it("blocks Sundays, holidays, today and the past", () => {
    expect(isBookableDay("2026-12-13", cfg, "2026-12-11")).toBe(false); // Sunday
    expect(isBookableDay("2026-12-25", cfg, "2026-12-11")).toBe(false); // holiday
    expect(isBookableDay("2026-12-11", cfg, "2026-12-11")).toBe(false); // today
    expect(isBookableDay("2026-12-14", cfg, "2026-12-11")).toBe(true); // Monday
  });
});
