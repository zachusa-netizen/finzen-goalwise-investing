import { describe, expect, it } from "vitest";
import { mergeSettings, waLink } from "@/lib/site";

describe("mergeSettings", () => {
  it("ignores seed placeholders so real defaults show", () => {
    const s = mergeSettings([
      {
        key: "compliance",
        value: { arn: "ARN-XXXXXX", euin: "EXXXXXX", valid_till: "DD/MM/YYYY" },
      },
      { key: "stats", value: { aum_cr: 0, clients: 0, as_on: "DD-MMM-YYYY" } },
    ]);
    expect(s.compliance.arn).toBe("ARN-180148");
    expect(s.compliance.euin).toBe("E363299");
    expect(s.stats.aum_cr).toBe(10);
    expect(s.stats.clients).toBe(120);
  });
  it("still lets real saved values win", () => {
    const s = mergeSettings([{ key: "stats", value: { aum_cr: 12, years: 0 } }]);
    expect(s.stats.aum_cr).toBe(12);
    expect(s.stats.years).toBe(5); // 0 is treated as "not set" and falls back to the default
  });

  it("replaces seed contact placeholders", () => {
    const s = mergeSettings([
      {
        key: "contact",
        value: {
          phone: "+91 90000 00000",
          whatsapp: "919000000000",
          email: "hello@finzen.example",
        },
      },
    ]);
    expect(s.contact.phone).toBe("+91 89397 70244");
    expect(s.contact.whatsapp).toBe("918939770244");
    expect(s.contact.email).toBe("buildwealthfinzen@gmail.com");
  });
});

describe("waLink", () => {
  it("opens WhatsApp with the prefilled message", () => {
    expect(waLink("918939770244")).toBe(
      "https://wa.me/918939770244?text=I%20would%20like%20to%20plan%20or%20start%20my%20Investment",
    );
    expect(waLink("+91 89397 70244")).toContain("wa.me/918939770244?");
  });
});
