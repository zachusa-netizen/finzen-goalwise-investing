// Single place for every tax rate, threshold and default assumption used by the calculators.
// Update this file when the law changes.
export type Slab = readonly [upTo: number, rate: number];

export const TAX = {
  asAmendedUpTo: "Finance Act 2025 (slabs for FY 2025-26)",
  cess: 0.04,
  sec80cLimit: 150000,
  equity: { stcgRate: 0.2, ltcgRate: 0.125, ltcgExemption: 125000, longTermMonths: 12 },
  // Debt-oriented funds bought on or after slabOnlyFrom are always taxed at the investor's slab rate.
  debt: { slabOnlyFrom: "2023-04-01", ltcgRate: 0.125, longTermMonths: 24 },
  otherFunds: { ltcgRate: 0.125, longTermMonths: 24 },
  elssLockInYears: 3,
  newRegime: {
    stdDeduction: 75000,
    rebateLimit: 1200000,
    slabs: [
      [400000, 0],
      [800000, 0.05],
      [1200000, 0.1],
      [1600000, 0.15],
      [2000000, 0.2],
      [2400000, 0.25],
      [Infinity, 0.3],
    ] as readonly Slab[],
  },
  oldRegime: {
    stdDeduction: 50000,
    rebateLimit: 500000,
    slabs: [
      [250000, 0],
      [500000, 0.05],
      [1000000, 0.2],
      [Infinity, 0.3],
    ] as readonly Slab[],
  },
  defaults: {
    equityReturn: 10,
    debtReturn: 6.5,
    inflation: 6,
    ppfRate: 7.1,
    epfRate: 8.25,
    ssyRate: 8.2,
  },
} as const;
