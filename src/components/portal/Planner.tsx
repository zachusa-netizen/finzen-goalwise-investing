import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, Note } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { inr } from "@/lib/finance";
import { goalPlan, monthsUntil, netWorth } from "@/lib/portal";
import { HYPO_NOTE } from "@/lib/site";
import { TAX } from "@/lib/tax-config";

const inputCls = "h-11 rounded-xl bg-background";
const FAIL = "We could not save that. Please try again.";

export function useGoals(userId: string) {
  return useQuery({
    queryKey: ["goals", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("goals")
        .select("id,name,target_amount,target_date,saved_amount")
        .order("target_date")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
}

export function useWorth(userId: string) {
  return useQuery({
    queryKey: ["net-worth", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("net_worth_items")
        .select("id,kind,label,amount")
        .order("created_at")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
}

const signed = (n: number) => (n < 0 ? `-${inr(-n)}` : inr(n));

export function WorthSummary({ userId }: { userId: string }) {
  const { data = [] } = useWorth(userId);
  const w = netWorth(data);
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="bg-ink text-lime">
        <p className="text-sm font-semibold uppercase tracking-wider">Net worth</p>
        <p className="mt-2 text-3xl font-bold tabular-nums" data-testid="net-worth">
          {signed(w.net)}
        </p>
      </Card>
      <Card>
        <p className="text-sm text-muted-foreground">What you own</p>
        <p className="mt-2 text-2xl font-bold tabular-nums">{inr(w.assets)}</p>
      </Card>
      <Card>
        <p className="text-sm text-muted-foreground">What you owe</p>
        <p className="mt-2 text-2xl font-bold tabular-nums">{inr(w.liabilities)}</p>
      </Card>
    </div>
  );
}

export function NetWorth({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const { data = [], isPending } = useWorth(userId);
  const [kind, setKind] = useState("asset");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["net-worth", userId] });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("net_worth_items")
        .insert({ kind, label: label.trim(), amount: Number(amount) });
      if (error) throw error;
    },
    onSuccess: () => {
      setLabel("");
      setAmount("");
      void refresh();
    },
    onError: () => toast.error(FAIL),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("net_worth_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void refresh(),
    onError: () => toast.error(FAIL),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !(Number(amount) >= 0) || amount === "") return;
    add.mutate();
  };

  return (
    <div className="space-y-6">
      <WorthSummary userId={userId} />
      <Card>
        <h2 className="text-lg font-bold">Add something you own or owe</h2>
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-end">
          <div>
            <Label htmlFor="nw-kind" className="mb-1.5 block">
              Type
            </Label>
            <select
              id="nw-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className={`${inputCls} w-full border border-input px-3 text-sm`}
            >
              <option value="asset">I own</option>
              <option value="liability">I owe</option>
            </select>
          </div>
          <div>
            <Label htmlFor="nw-label" className="mb-1.5 block">
              What is it?
            </Label>
            <Input
              id="nw-label"
              required
              maxLength={60}
              placeholder={kind === "asset" ? "Mutual funds, gold, house…" : "Home loan, card dues…"}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <Label htmlFor="nw-amount" className="mb-1.5 block">
              Amount (₹)
            </Label>
            <Input
              id="nw-amount"
              required
              inputMode="numeric"
              maxLength={12}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
              className={inputCls}
            />
          </div>
          <Button type="submit" className="rounded-full" disabled={add.isPending}>
            Add
          </Button>
        </form>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        {(
          [
            ["asset", "What you own"],
            ["liability", "What you owe"],
          ] as const
        ).map(([k, title]) => {
          const rows = data.filter((r) => r.kind === k);
          return (
            <Card key={k}>
              <h2 className="text-lg font-bold">{title}</h2>
              {rows.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  {isPending ? "Loading…" : "Nothing added yet."}
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {rows.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="min-w-0 truncate">{r.label}</span>
                      <span className="flex shrink-0 items-center gap-2 tabular-nums">
                        {inr(Number(r.amount))}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-full"
                          aria-label={`Remove ${r.label}`}
                          onClick={() => remove.mutate(r.id)}
                        >
                          <Trash2 />
                        </Button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Enter rounded amounts only. Do not enter account numbers, PAN or passwords.
      </p>
    </div>
  );
}

export function Goals({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const { data = [], isPending } = useGoals(userId);
  const [form, setForm] = useState({ name: "", target: "", date: "", saved: "" });
  const [growth, setGrowth] = useState<number>(TAX.defaults.equityReturn);
  const [error, setError] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["goals", userId] });
  const today = new Date();

  const add = useMutation({
    mutationFn: async () => {
      const { error: err } = await supabase.from("goals").insert({
        name: form.name.trim(),
        target_amount: Number(form.target),
        target_date: form.date,
        saved_amount: Number(form.saved || 0),
      });
      if (err) throw err;
    },
    onSuccess: () => {
      setForm({ name: "", target: "", date: "", saved: "" });
      void refresh();
    },
    onError: () => toast.error(FAIL),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error: err } = await supabase.from("goals").delete().eq("id", id);
      if (err) throw err;
    },
    onSuccess: () => void refresh(),
    onError: () => toast.error(FAIL),
  });
  const setSaved = useMutation({
    mutationFn: async (v: { id: string; saved: number }) => {
      const { error: err } = await supabase
        .from("goals")
        .update({ saved_amount: v.saved })
        .eq("id", v.id);
      if (err) throw err;
    },
    onSuccess: () => {
      toast.success("Saved.");
      void refresh();
    },
    onError: () => toast.error(FAIL),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please give the goal a name.");
    if (!(Number(form.target) > 0)) return setError("Please enter how much the goal needs.");
    if (!form.date || form.date <= today.toISOString().slice(0, 10))
      return setError("Please choose a date in the future.");
    setError("");
    add.mutate();
  };
  const digits = (k: "target" | "saved") => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value.replace(/\D/g, "") }));

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-lg font-bold">Add a goal</h2>
        <form onSubmit={submit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="g-name" className="mb-1.5 block">
              Goal
            </Label>
            <Input
              id="g-name"
              maxLength={60}
              placeholder="Child's education"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <Label htmlFor="g-target" className="mb-1.5 block">
              Amount needed (₹)
            </Label>
            <Input
              id="g-target"
              inputMode="numeric"
              maxLength={12}
              value={form.target}
              onChange={digits("target")}
              className={inputCls}
            />
          </div>
          <div>
            <Label htmlFor="g-date" className="mb-1.5 block">
              Needed by
            </Label>
            <Input
              id="g-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <Label htmlFor="g-saved" className="mb-1.5 block">
              Already set aside (₹)
            </Label>
            <Input
              id="g-saved"
              inputMode="numeric"
              maxLength={12}
              value={form.saved}
              onChange={digits("saved")}
              className={inputCls}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-4">
              {error}
            </p>
          )}
          <div className="sm:col-span-2 lg:col-span-4">
            <Button type="submit" className="rounded-full" disabled={add.isPending}>
              Add goal
            </Button>
          </div>
        </form>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Label htmlFor="g-growth">Assumed yearly growth (%)</Label>
        <Input
          id="g-growth"
          type="number"
          min={0}
          max={20}
          step={0.5}
          value={growth}
          onChange={(e) => setGrowth(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
          className={`${inputCls} w-24`}
        />
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {isPending ? "Loading…" : "No goals yet. Add your first one above."}
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((g) => {
            const months = monthsUntil(g.target_date, today);
            const plan = goalPlan(Number(g.target_amount), Number(g.saved_amount), months, growth);
            return (
              <li key={g.id}>
                <GoalCard
                  id={g.id}
                  name={g.name}
                  target={Number(g.target_amount)}
                  saved={Number(g.saved_amount)}
                  date={g.target_date}
                  months={months}
                  monthly={plan.monthly}
                  progress={plan.progress}
                  growth={growth}
                  onSave={(saved) => setSaved.mutate({ id: g.id, saved })}
                  onRemove={() => remove.mutate(g.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
      <Note>
        {HYPO_NOTE} The monthly amount assumes the growth rate you enter above, which is hypothetical
        and not guaranteed. Mutual fund investments are subject to market risks.
      </Note>
    </div>
  );
}

function GoalCard(p: {
  id: string;
  name: string;
  target: number;
  saved: number;
  date: string;
  months: number;
  monthly: number;
  progress: number;
  growth: number;
  onSave: (saved: number) => void;
  onRemove: () => void;
}) {
  const [saved, setSaved] = useState(String(p.saved));
  const when = new Date(`${p.date}T00:00:00`).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold">{p.name}</h3>
          <p className="text-sm text-muted-foreground">
            {inr(p.target)} by {when}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 rounded-full"
          aria-label={`Remove goal ${p.name}`}
          onClick={p.onRemove}
        >
          <Trash2 />
        </Button>
      </div>
      <div
        className="mt-4 h-2.5 rounded-full bg-muted"
        role="progressbar"
        aria-label={`${p.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p.progress)}
      >
        <div className="h-2.5 rounded-full bg-lime" style={{ width: `${p.progress}%` }} />
      </div>
      <p className="mt-2 text-sm">
        {Math.round(p.progress)}% set aside.{" "}
        {p.monthly > 0 ? (
          <>
            About <strong className="tabular-nums">{inr(p.monthly)}</strong> a month for {p.months}{" "}
            months at an assumed {p.growth}% a year would cover the rest.
          </>
        ) : (
          "At the assumed growth, what you have set aside would cover this goal."
        )}
      </p>
      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          p.onSave(Number(saved || 0));
        }}
      >
        <div>
          <Label htmlFor={`saved-${p.id}`} className="mb-1.5 block text-xs">
            Set aside so far (₹)
          </Label>
          <Input
            id={`saved-${p.id}`}
            inputMode="numeric"
            maxLength={12}
            value={saved}
            onChange={(e) => setSaved(e.target.value.replace(/\D/g, ""))}
            className="h-10 w-40 rounded-xl bg-background"
          />
        </div>
        <Button type="submit" variant="outline" className="rounded-full">
          Update
        </Button>
      </form>
    </Card>
  );
}

export function GoalsSummary({ userId }: { userId: string }) {
  const { data = [] } = useGoals(userId);
  const today = new Date();
  const monthly = data.reduce(
    (s, g) =>
      s +
      goalPlan(
        Number(g.target_amount),
        Number(g.saved_amount),
        monthsUntil(g.target_date, today),
        TAX.defaults.equityReturn,
      ).monthly,
    0,
  );
  return (
    <Card>
      <p className="text-sm text-muted-foreground">Your goals</p>
      <p className="mt-2 text-2xl font-bold tabular-nums">{data.length}</p>
      {data.length > 0 && (
        <p className="mt-1 text-sm text-muted-foreground">
          Together about {inr(monthly)} a month at an assumed {TAX.defaults.equityReturn}% a year.{" "}
          {HYPO_NOTE}
        </p>
      )}
    </Card>
  );
}
