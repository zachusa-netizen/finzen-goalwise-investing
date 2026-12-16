import { afterEach, describe, expect, it, vi } from "vitest";
import { findInAmfiList, loadFundMeasures } from "@/lib/fund-data.server";

const LIST = [
  "Open Ended Schemes(Equity Scheme - Flexi Cap Fund)",
  "",
  "Sample Mutual Fund",
  "100001;INF000A00001;-;Sample Flexi Cap Fund - Regular Plan - Growth;16.00;01-Dec-2025",
  "100002;INF000A00002;-;Sample Flexi Cap Fund - Regular Plan - IDCW;12.00;01-Dec-2025",
  "100003;INF000A00003;-;Sample New Fund - Regular Plan - Growth;10.10;01-Dec-2025",
  "100004;INF000A00004;-;Sample Unreachable Fund - Regular Plan - Growth;10.10;01-Dec-2025",
  "100005;INF000A00005;-;Sample Listed Today Fund - Regular Plan - Growth;10.00;01-Dec-2025",
].join("\n");

const HISTORY: Record<string, unknown> = {
  // A fund launched three weeks ago: too short for any rolling return or a standard deviation.
  "100003": { data: [{ date: "01-12-2025", nav: "10.10" }, { date: "24-11-2025", nav: "10.05" }, { date: "10-11-2025", nav: "10.00" }] },
  "100005": { data: [{ date: "01-12-2025", nav: "10.00" }] },
  "100001": { data: [] },
};

function stubFetch(listOk = true) {
  const calls: { url: string; method: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", async (input: unknown, init?: { method?: string; body?: unknown }) => {
    const url = String(input);
    calls.push({ url, method: init?.method ?? "GET", body: init?.body ?? null });
    if (url.includes("amfiindia.com")) return new Response(listOk ? LIST : "", { status: listOk ? 200 : 503 });
    const code = url.split("/").pop() ?? "";
    return code in HISTORY ? Response.json(HISTORY[code]) : new Response("", { status: 500 });
  });
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe("published NAV lookup", () => {
  const isins = ["INF000A00002", "INF000A00003", "INF000A00004", "INF000A00005", "INF000Z99999"];

  it("says why a scheme cannot be assessed instead of filling in figures", async () => {
    stubFetch();
    const res = await loadFundMeasures(isins);
    if (!res.ok) throw new Error("expected a result");
    const by = Object.fromEntries(res.funds.map((f) => [f.isin, f]));
    expect(by["INF000Z99999"]).toMatchObject({ schemeName: null, measures: null });
    expect(by["INF000Z99999"]?.note).toMatch(/not in AMFI's daily NAV list/);
    expect(by["INF000A00002"]?.note).toMatch(/IDCW/);
    expect(by["INF000A00004"]?.note).toMatch(/could not be fetched/);
    expect(by["INF000A00005"]?.note).toMatch(/too short/);
    // Three weeks of history: dates are reported, but no return, deviation or drawdown is made up.
    const young = by["INF000A00003"]?.measures;
    expect(young).toMatchObject({ from: "2025-11-10", to: "2025-12-01", rolling: [], volatility: null });
    expect(by["INF000A00003"]?.category).toBe("Equity Scheme - Flexi Cap Fund");
    expect([by["INF000A00003"]?.plan, by["INF000Z99999"]?.plan]).toEqual(["Regular", null]);
  });

  it("reads the plan from the scheme master's plan column, and leaves it empty when none is recorded", () => {
    const found = findInAmfiList(
      [
        "147944;INF000B00001;-;Sample Small Cap Fund;Regular Plan;Growth;51.228;15-Dec-2026",
        "147945;INF000B00002;-;Sample Small Cap Fund;Direct Plan;Growth;56.1;15-Dec-2026",
        "147946;INF000B00003;-;Sample Old Fund;-;Growth;12.3;15-Dec-2026",
      ].join("\n"),
      ["INF000B00001", "INF000B00002", "INF000B00003"],
    );
    expect([...found.values()].map((x) => x.plan)).toEqual(["Regular", "Direct", null]);
  });

  it("reports an unreachable NAV list as a failure, not as empty measures", async () => {
    stubFetch(false);
    expect(await loadFundMeasures(isins)).toMatchObject({ ok: false });
  });

  it("sends nothing but public scheme codes to the NAV services", async () => {
    const calls = stubFetch();
    await loadFundMeasures(isins);
    expect(calls.map((c) => c.url).sort()).toEqual([
      "https://api.mfapi.in/mf/100003",
      "https://api.mfapi.in/mf/100004",
      "https://api.mfapi.in/mf/100005",
      "https://portal.amfiindia.com/spages/NAVAll.txt",
    ]);
    for (const c of calls) {
      expect(c.method).toBe("GET");
      expect(c.body).toBeNull();
      expect(c.url).not.toMatch(/INF000/); // the investor's ISINs are matched here, not sent on
    }
  });
});
