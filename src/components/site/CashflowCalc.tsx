import { useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Calc } from "@/lib/calculators";
import { cashflowReturn, inr, pct, type FlowEntry } from "@/lib/finance";
import { useT } from "@/lib/i18n";
import { CALC_NOTE, HYPO_NOTE } from "@/lib/site";
import { Card, Note } from "./Bits";
import { CalcActions } from "./CalcView";

type Row = { id: number; date: string; amount: string; kind: FlowEntry["kind"] };
const blank = (id: number): Row => ({ id, date: "", amount: "", kind: "in" });
const field = "h-10 rounded-xl bg-background";

/** Return on an investment from the visitor's own dated cash flows. Nothing typed here leaves the device. */
export function CashflowCalc({ calc }: { calc: Calc }) {
  const { tx } = useT();
  const nextId = useRef(3);
  const [rows, setRows] = useState<Row[]>([blank(1), blank(2)]);
  const [value, setValue] = useState("");
  const [asOn, setAsOn] = useState("");
  useEffect(() => {
    const d = new Date();
    setAsOn(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    );
  }, []);
  const edit = (id: number, patch: Partial<Row>) =>
    setRows((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const result = cashflowReturn(
    rows.map((r) => ({ date: r.date, amount: Number(r.amount) || 0, kind: r.kind })),
    Number(value) || 0,
    asOn,
  );
  const out = [
    { label: "Total invested", value: inr(result.invested) },
    { label: "Total withdrawn", value: inr(result.withdrawn) },
    { label: "Value on that date", value: inr(Number(value) || 0) },
    { label: "Gain or loss", value: inr(result.gain) },
    {
      label: "Annualised return (XIRR)",
      value: result.rate === null ? "–" : pct(result.rate),
      strong: true,
    },
  ];
  const summary = `${tx(calc.title)} (Finzen)\n${out.map((r) => `${tx(r.label)}: ${r.value}`).join("\n")}\n${tx(HYPO_NOTE)}`;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <Card className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold">{tx("Your cash flows")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {tx("Add each amount you invested or withdrew with its date. Nothing you type here is saved or sent.")}
          </p>
        </div>
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li
              key={r.id}
              className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
            >
              <Input
                type="date"
                aria-label={`${tx("Date")} ${i + 1}`}
                value={r.date}
                onChange={(e) => edit(r.id, { date: e.target.value })}
                className={field}
              />
              <select
                aria-label={`${tx("Type")} ${i + 1}`}
                value={r.kind}
                onChange={(e) => edit(r.id, { kind: e.target.value === "out" ? "out" : "in" })}
                className={`${field} border border-input px-3 text-sm`}
              >
                <option value="in">{tx("Invested")}</option>
                <option value="out">{tx("Withdrawn")}</option>
              </select>
              <Input
                type="number"
                inputMode="decimal"
                min={0}
                placeholder="₹"
                aria-label={`${tx("Amount")} ${i + 1}`}
                value={r.amount}
                onChange={(e) => edit(r.id, { amount: e.target.value })}
                className={`${field} text-right tabular-nums`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${tx("Remove row")} ${i + 1}`}
                disabled={rows.length === 1}
                onClick={() => setRows((list) => list.filter((x) => x.id !== r.id))}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={() => setRows((list) => [...list, blank(nextId.current++)])}
        >
          <Plus /> {tx("Add a row")}
        </Button>
        <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="cf-value" className="mb-1.5 block">
              {tx("What it is worth now (₹)")}
            </Label>
            <Input
              id="cf-value"
              type="number"
              inputMode="decimal"
              min={0}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={`${field} text-right tabular-nums`}
            />
          </div>
          <div>
            <Label htmlFor="cf-ason" className="mb-1.5 block">
              {tx("Value as on")}
            </Label>
            <Input
              id="cf-ason"
              type="date"
              value={asOn}
              onChange={(e) => setAsOn(e.target.value)}
              className={field}
            />
          </div>
        </div>
      </Card>
      <div className="space-y-6">
        <Card>
          <h2 className="text-lg font-semibold">{tx("Illustration")}</h2>
          <dl className="mt-4 divide-y divide-border">
            {out.map((r) => (
              <div
                key={r.label}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-3"
              >
                <dt className="text-sm text-muted-foreground">{tx(r.label)}</dt>
                <dd
                  data-testid={r.strong ? "xirr" : undefined}
                  className={`text-right tabular-nums ${r.strong ? "rounded-lg bg-lime px-2 py-0.5 text-xl font-bold text-ink" : "font-medium"}`}
                >
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">
            {tx(
              result.rate === null
                ? "Add at least one dated investment and what it is worth now to see the return."
                : "This uses the figures you enter. It does not represent any scheme's performance.",
            )}
          </p>
        </Card>
        <Note>
          {tx(CALC_NOTE)} {tx(HYPO_NOTE)}
        </Note>
        <CalcActions summary={summary} topic={calc.title} />
      </div>
    </div>
  );
}
