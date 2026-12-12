// Terms an AMFI-registered distributor must not use in public content.
export const PROHIBITED_TERMS = [
  "guaranteed",
  "guarantee",
  "assured",
  "risk-free",
  "risk free",
  "best fund",
  "top-performing",
  "top performing",
  "double your money",
  "double",
  "no risk",
  "tax-free returns",
  "high returns",
  "profit",
  "we advise",
  "our recommendation",
  "recommended fund",
  "zero commission",
  "cashback",
];

export function findProhibited(text: string): string[] {
  const found: string[] = [];
  for (const term of PROHIBITED_TERMS) {
    const pattern = new RegExp(`(^|[^a-z])${term.replace(/[-\s]/g, "[-\\s]")}([^a-z]|$)`, "i");
    if (pattern.test(text)) found.push(term);
  }
  return found;
}

/** A testimonial is shown publicly only with consent on record and admin approval. */
export function isTestimonialPublic(t: { consent_received: boolean; approved: boolean }): boolean {
  return t.consent_received && t.approved;
}
