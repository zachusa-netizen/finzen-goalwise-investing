import { ClientOnly, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MessageCircle, Printer } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { Calc } from "@/lib/calculators";
import { inr } from "@/lib/finance";
import { useT } from "@/lib/i18n";
import type { Quiz } from "@/lib/quizzes";
import { CALC_NOTE, HYPO_NOTE } from "@/lib/site";
import { Card, Note } from "./Bits";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];
const short = (v: number) =>
  v >= 1e7
    ? `${(v / 1e7).toFixed(1)}Cr`
    : v >= 1e5
      ? `${(v / 1e5).toFixed(1)}L`
      : v >= 1e3
        ? `${Math.round(v / 1e3)}K`
        : String(v);

export function CalcView({ calc }: { calc: Calc }) {
  const { tx } = useT();
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(calc.fields.map((f) => [f.key, f.def])),
  );
  const result = useMemo(() => calc.compute((k) => values[k] ?? 0), [calc, values]);
  const set = (k: string, v: number) => setValues((s) => ({ ...s, [k]: v }));
  const summary = `${tx(calc.title)} (Finzen)\n${result.rows.map((r) => `${tx(r.label)}: ${r.value}`).join("\n")}\n${tx(HYPO_NOTE)}`;
  const series = result.series ?? [];

  return (
    <>
      <section className="print-only mb-4 flex-col gap-1" aria-hidden>
        <h2 className="text-xl font-bold">{tx(calc.title)}</h2>
        <p className="text-xs">
          Prepared by Finzen{" "}
          <ClientOnly>
            on{" "}
            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </ClientOnly>
        </p>
        <h3 className="mt-2 font-semibold">{tx("Assumptions used")}</h3>
        <ul className="text-sm">
          {calc.fields.map((f) => {
            const v = values[f.key] ?? f.def;
            const shown = f.options
              ? tx(String(f.options.find((o) => o.value === v)?.label ?? v))
              : `${v.toLocaleString("en-IN")} ${f.unit ?? ""}`;
            return (
              <li key={f.key}>
                {tx(f.label)}: <strong>{shown}</strong>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card className="no-print space-y-6">
          <h2 className="text-lg font-semibold">{tx("Your assumptions")}</h2>
          {calc.fields.map((f) => {
            const v = values[f.key] ?? f.def;
            const id = `f-${f.key}`;
            return (
              <div key={f.key}>
                <div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <Label htmlFor={id} className="min-w-0 leading-snug">
                    {tx(f.label)}
                  </Label>
                  {f.options ? null : (
                    <div className="flex shrink-0 items-center gap-1">
                      <Input
                        id={id}
                        type="number"
                        inputMode="decimal"
                        min={f.min}
                        max={f.max}
                        step={f.step}
                        value={v}
                        onChange={(e) =>
                          set(f.key, Math.min(f.max, Math.max(0, Number(e.target.value) || 0)))
                        }
                        className="h-10 w-32 rounded-xl bg-background text-right tabular-nums"
                      />
                      <span className="w-7 text-sm text-muted-foreground">{f.unit}</span>
                    </div>
                  )}
                </div>
                {f.options ? (
                  <select
                    id={id}
                    value={v}
                    onChange={(e) => set(f.key, Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {tx(o.label)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Slider
                    aria-label={tx(f.label)}
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    value={[Math.max(f.min, v)]}
                    onValueChange={([n]) => n !== undefined && set(f.key, n)}
                  />
                )}
              </div>
            );
          })}
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-semibold">{tx("Illustration")}</h2>
            <dl className="mt-4 divide-y divide-border">
              {result.rows.map((r) => (
                <div
                  key={r.label}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-3"
                >
                  <dt className="text-sm text-muted-foreground">{tx(r.label)}</dt>
                  <dd
                    className={`text-right tabular-nums ${r.strong ? "rounded-lg bg-lime px-2 py-0.5 text-xl font-bold text-ink" : "font-medium"}`}
                  >
                    {r.value}
                  </dd>
                </div>
              ))}
            </dl>
            {result.chart && series.length > 0 && (
              <div className="mt-6 h-64" role="img" aria-label={`Chart for ${calc.title}`}>
                <ClientOnly fallback={<div className="h-full rounded-2xl bg-muted" />}>
                  <ResponsiveContainer width="100%" height="100%">
                    {result.chart.length > 2 ? (
                      <AreaChart data={result.chart} margin={{ left: 0, right: 8, top: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          interval="preserveStartEnd"
                        />
                        <YAxis
                          tickFormatter={short}
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          width={48}
                        />
                        <Tooltip
                          formatter={(v) => inr(Number(v))}
                          contentStyle={{
                            borderRadius: 12,
                            background: "var(--card)",
                            border: "1px solid var(--border)",
                            color: "var(--foreground)",
                          }}
                        />
                        <Legend />
                        {series.map((s, i) => (
                          <Area
                            key={s}
                            type="monotone"
                            dataKey={s}
                            name={tx(s)}
                            stroke={COLORS[i % 3] ?? ""}
                            fill={COLORS[i % 3] ?? ""}
                            fillOpacity={0.25}
                            strokeWidth={2}
                          />
                        ))}
                      </AreaChart>
                    ) : (
                      <BarChart data={result.chart} margin={{ left: 0, right: 8, top: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        />
                        <YAxis
                          tickFormatter={short}
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          width={48}
                        />
                        <Tooltip
                          formatter={(v) => inr(Number(v))}
                          contentStyle={{
                            borderRadius: 12,
                            background: "var(--card)",
                            border: "1px solid var(--border)",
                            color: "var(--foreground)",
                          }}
                        />
                        {series.map((s, i) => (
                          <Bar
                            key={s}
                            dataKey={s}
                            name={tx(s)}
                            fill={COLORS[(i + 1) % 3] ?? ""}
                            radius={[8, 8, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </ClientOnly>
              </div>
            )}
            {result.note && <p className="mt-4 text-sm text-muted-foreground">{tx(result.note)}</p>}
          </Card>
          <Note>
            {tx(CALC_NOTE)} {tx(HYPO_NOTE)}
          </Note>
          <CalcActions summary={summary} topic={calc.title} />
        </div>
      </div>
    </>
  );
}

export function CalcActions({ summary, topic }: { summary: string; topic: string }) {
  const { tx } = useT();
  return (
    <div className="no-print flex flex-wrap gap-3">
      <Button variant="outline" className="rounded-full" onClick={() => window.print()}>
        <Printer /> {tx("Print or save as PDF")}
      </Button>
      <Button asChild variant="outline" className="rounded-full">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(summary)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle /> {tx("Share on WhatsApp")}
        </a>
      </Button>
      <Button asChild className="rounded-full">
        <Link to="/contact" search={{ topic }}>
          {tx("Discuss this with us")}
        </Link>
      </Button>
    </div>
  );
}

export function QuizView({ quiz }: { quiz: Quiz }) {
  const { tx } = useT();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const total = quiz.questions.length;
  const score = Object.values(answers).reduce((a, b) => a + b, 0);
  const band = quiz.bands.find((b) => score <= b.upTo) ?? quiz.bands.at(-1);
  const complete = Object.keys(answers).length === total;

  if (done && band) {
    return (
      <div className="max-w-2xl space-y-6">
        <Card>
          <p className="text-sm text-muted-foreground">{tx("Your result")}</p>
          <p className="mt-2 inline-block rounded-xl bg-lime px-3 py-1 text-2xl font-bold text-ink">
            {tx(band.label)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {tx(`Score ${score} of ${total * 2}`)}
          </p>
          <p className="mt-4 leading-relaxed">{tx(band.text)}</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {band.tips.map((t) => (
              <li key={t}>{tx(t)}</li>
            ))}
          </ul>
        </Card>
        <Note>{tx(quiz.disclaimer)}</Note>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => (setAnswers({}), setDone(false))}
          >
            {tx("Start again")}
          </Button>
          <Button asChild className="rounded-full">
            <Link to="/contact" search={{ topic: quiz.title }}>
              {tx("Schedule a call")}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="max-w-2xl space-y-5"
      onSubmit={(e) => (e.preventDefault(), complete && setDone(true))}
    >
      {quiz.questions.map((q, i) => (
        <fieldset key={q.q} className="rounded-3xl border border-border bg-card p-5">
          <legend className="px-1 font-medium">
            {i + 1}. {tx(q.q)}
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {q.options.map((o, score) => (
              <label
                key={o}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${answers[i] === score ? "border-ink bg-lime text-ink" : "border-border"}`}
              >
                <input
                  type="radio"
                  name={`q${i}`}
                  className="accent-ink"
                  checked={answers[i] === score}
                  onChange={() => setAnswers((a) => ({ ...a, [i]: score }))}
                />
                {tx(o)}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <Note>{tx(quiz.disclaimer)}</Note>
      <Button type="submit" size="lg" className="rounded-full" disabled={!complete}>
        {tx("See my result")}
      </Button>
      {!complete && (
        <p className="text-sm text-muted-foreground">
          {tx(`Answer all ${total} questions to see your result.`)}
        </p>
      )}
    </form>
  );
}
