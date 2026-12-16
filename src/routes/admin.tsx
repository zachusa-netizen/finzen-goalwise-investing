import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { weeklySummary } from "@/lib/admin.functions";
import type { Count, WeeklySummaryResult } from "@/lib/weekly-summary";
import { findProhibited } from "@/lib/compliance";
import { DEFAULT_SETTINGS, SETTINGS_KEYS } from "@/lib/site";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin | Finzen" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: Admin,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;
// The generated Supabase types are strict per table; the admin tables are generic, so use a loose handle.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

function Login({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/admin`,
    });
    if ("redirected" in result && result.redirected) return;
    setBusy(false);
    if (result.error) toast.error("Sign-in failed. Please try again.");
    else onDone();
  };
  return (
    <Section title="Admin sign in">
      <Card className="max-w-md space-y-3">
        <Button
          disabled={busy}
          onClick={submit}
          className="h-10 gap-2.5 rounded-full border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2]"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          Sign in with Google
        </Button>
        <p className="text-xs text-muted-foreground">
          Only Google accounts on Finzen's admin list get access.
        </p>
      </Card>
    </Section>
  );
}

function csv(rows: Row[]): string {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]).filter((c) => c !== "manage_token");
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

function Inbox({ table, statuses, cols }: { table: string; statuses: string[]; cols: string[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  const load = useCallback(async () => {
    const { data, error } = await db
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) toast.error(error.message);
    else setRows(data ?? []);
  }, [table]);
  useEffect(() => {
    void load();
  }, [load]);
  const setStatus = async (id: string, status: string) => {
    const { error } = await db.from(table).update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
  };
  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([csv(rows)], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${table}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{rows.length} records</p>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={exportCsv}
          disabled={!rows.length}
        >
          Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              {(statuses.length ? [...cols, "status"] : cols).map((c) => (
                <th key={c} className="px-3 py-2 font-semibold capitalize">
                  {c.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)} className="border-t border-border align-top">
                {cols.map((c) => (
                  <td key={c} className="max-w-xs px-3 py-2">
                    {String(r[c] ?? "")}
                  </td>
                ))}
                <td className={statuses.length ? "px-3 py-2" : "hidden"}>
                  <select
                    aria-label="Status"
                    className="rounded-lg border border-input bg-background px-2 py-1"
                    value={String(r.status)}
                    onChange={(e) => setStatus(String(r.id), e.target.value)}
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Testimonials() {
  const [rows, setRows] = useState<Row[]>([]);
  const load = useCallback(async () => {
    const { data, error } = await db
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows(data ?? []);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const save = async (r: Row, patch: Row) => {
    const next = { ...r, ...patch };
    const flags = findProhibited(String(next.quote ?? ""));
    if (patch.approved === true) {
      if (!next.consent_received) {
        toast.error("Record the client's consent before approving.");
        return;
      }
      if (
        flags.length &&
        !window.confirm(
          `This quote contains: ${flags.join(", ")}. Publishing it may breach AMFI/SEBI rules. Publish anyway?`,
        )
      )
        return;
    }
    if (patch.consent_received === true && !next.date_of_consent)
      patch.date_of_consent = new Date().toISOString().slice(0, 10);
    const { error } = await db.from("testimonials").update(patch).eq("id", r.id);
    if (error) toast.error(error.message);
    else void load();
  };
  return (
    <div className="space-y-3">
      {rows.length === 0 && <p className="text-muted-foreground">No feedback yet.</p>}
      {rows.map((r) => {
        const flags = findProhibited(String(r.quote ?? ""));
        return (
          <Card key={String(r.id)} className="space-y-2">
            <p className="leading-relaxed">“{String(r.quote)}”</p>
            <p className="text-sm text-muted-foreground">
              {String(r.name)}
              {r.city ? `, ${String(r.city)}` : ""}
              {r.duration ? ` · ${String(r.duration)}` : ""}
            </p>
            {flags.length > 0 && (
              <p className="text-sm font-medium text-destructive">
                Compliance flag: {flags.join(", ")}
              </p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(r.consent_received)}
                  onChange={(e) => save(r, { consent_received: e.target.checked })}
                />{" "}
                Consent received
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(r.approved)}
                  onChange={(e) => save(r, { approved: e.target.checked })}
                />{" "}
                Approved for website
              </label>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

const CATEGORIES = [
  "Basics",
  "SIP",
  "Tax",
  "Retirement",
  "Goal Planning",
  "Debt Funds",
  "Market Myths",
  "Regulatory Updates",
];
const BLANK_POST = {
  title: "",
  slug: "",
  category: "Basics",
  excerpt: "",
  body: "",
  author: "Finzen Team",
  reading_minutes: 4,
  published: false,
};

function Articles() {
  const [rows, setRows] = useState<Row[]>([]);
  const [edit, setEdit] = useState<Row | null>(null);
  const load = useCallback(async () => {
    const { data, error } = await db
      .from("posts")
      .select("*")
      .order("published_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows(data ?? []);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const save = async () => {
    if (!edit) return;
    const slug = String(edit.slug || edit.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!edit.title || !slug) {
      toast.error("Add a title first.");
      return;
    }
    const flags = findProhibited(`${edit.title} ${edit.excerpt} ${edit.body}`);
    if (edit.published && flags.length) {
      toast.error(`Reword before publishing. Flagged terms: ${flags.join(", ")}`);
      return;
    }
    const row = { ...edit, slug, reading_minutes: Number(edit.reading_minutes) || 4 };
    const { error } = edit.id
      ? await db.from("posts").update(row).eq("id", edit.id)
      : await db.from("posts").insert(row);
    if (error) toast.error(error.message);
    else {
      toast.success("Article saved.");
      setEdit(null);
      void load();
    }
  };
  if (edit) {
    const set = (k: string, v: unknown) => setEdit({ ...edit, [k]: v });
    const flags = findProhibited(`${edit.title} ${edit.excerpt} ${edit.body}`);
    return (
      <div className="max-w-3xl space-y-3">
        <label className="block text-sm font-medium">
          Title
          <Input value={edit.title} onChange={(e) => set("title", e.target.value)} />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium">
            Category
            <select
              className="mt-1 block h-9 w-full rounded-md border border-input bg-background px-2"
              value={edit.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Author
            <Input value={edit.author} onChange={(e) => set("author", e.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Reading time (minutes)
            <Input
              type="number"
              min={1}
              value={edit.reading_minutes}
              onChange={(e) => set("reading_minutes", e.target.value)}
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Short summary
          <Textarea value={edit.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Article text (leave a blank line between paragraphs; start a line with ## for a heading)
          <Textarea
            className="min-h-72"
            value={edit.body}
            onChange={(e) => set("body", e.target.value)}
          />
        </label>
        {flags.length > 0 && (
          <p className="text-sm font-medium text-destructive">
            Compliance flag: {flags.join(", ")}
          </p>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(edit.published)}
            onChange={(e) => set("published", e.target.checked)}
          />{" "}
          Published on the website
        </label>
        <div className="flex gap-2">
          <Button className="rounded-full" onClick={save}>
            Save article
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => setEdit(null)}>
            Back
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <Button className="rounded-full" onClick={() => setEdit({ ...BLANK_POST })}>
        New article
      </Button>
      {rows.map((r) => (
        <Card key={String(r.id)} className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium">{String(r.title)}</p>
            <p className="text-sm text-muted-foreground">
              {String(r.category)} · {String(r.published_at)} · {r.published ? "Published" : "Draft"}
            </p>
          </div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => setEdit(r)}>
            Edit
          </Button>
        </Card>
      ))}
    </div>
  );
}

function SettingsEditor() {
  const [key, setKey] = useState<string>(SETTINGS_KEYS[0] ?? "compliance");
  const [text, setText] = useState("");
  useEffect(() => {
    void (async () => {
      const { data } = await db.from("site_settings").select("value").eq("key", key).maybeSingle();
      const fallback = DEFAULT_SETTINGS[key as keyof typeof DEFAULT_SETTINGS];
      setText(JSON.stringify({ ...(fallback as object), ...(data?.value ?? {}) }, null, 2));
    })();
  }, [key]);
  const save = async () => {
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      toast.error("That is not valid JSON.");
      return;
    }
    const { error } = await db
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) toast.error(error.message);
    else toast.success("Saved. Changes are written to the audit log.");
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {SETTINGS_KEYS.map((k) => (
          <Button
            key={k}
            size="sm"
            variant={k === key ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setKey(k)}
          >
            {k}
          </Button>
        ))}
      </div>
      <Textarea
        aria-label={`${key} settings JSON`}
        className="min-h-80 font-mono text-xs"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Button className="rounded-full" onClick={save}>
        Save {key}
      </Button>
      <p className="text-xs text-muted-foreground">
        ARN, EUIN, address, AUM figures and testimonial changes are recorded in the audit log with
        your email and time.
      </p>
    </div>
  );
}

function Checker() {
  const [text, setText] = useState("");
  const found = findProhibited(text);
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Paste any copy (articles, emails, social posts) before publishing.
      </p>
      <Textarea
        aria-label="Text to check"
        className="min-h-48"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {text &&
        (found.length ? (
          <p className="font-medium text-destructive">
            Flagged terms: {found.join(", ")}. Reword before publishing.
          </p>
        ) : (
          <p className="font-medium">No prohibited terms found.</p>
        ))}
    </div>
  );
}

function Audit() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    void (async () => {
      const { data } = await db
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      setRows(data ?? []);
    })();
  }, []);
  return (
    <ul className="space-y-2 text-sm">
      {rows.map((r) => (
        <li key={String(r.id)} className="rounded-xl border border-border bg-card p-3">
          <b>{String(r.area)}</b> · {String(r.item)} · {String(r.user_email ?? "system")} ·{" "}
          {new Date(String(r.created_at)).toLocaleString("en-IN")}
        </li>
      ))}
      {rows.length === 0 && <li className="text-muted-foreground">No edits recorded yet.</li>}
    </ul>
  );
}

function Counts({ title, rows }: { title: string; rows: Count[] }) {
  return (
    <Card className="space-y-2">
      <h3 className="font-semibold">{title}</h3>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">None this week.</p>}
      <ul className="space-y-1 text-sm">
        {rows.map((r) => (
          <li key={r.label} className="flex justify-between gap-3">
            <span className="min-w-0 capitalize">{r.label.replace(/_/g, " ")}</span>
            <b>{r.count}</b>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function WeeklySummary() {
  const run = useServerFn(weeklySummary);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<WeeklySummaryResult | null>(null);
  const generate = async () => {
    setBusy(true);
    try {
      setResult(await run());
    } catch {
      toast.error("The summary could not be loaded. Please sign in again and retry.");
    } finally {
      setBusy(false);
    }
  };
  const d = result?.digest;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button className="rounded-full" onClick={generate} disabled={busy}>
          {busy ? "Writing the summary…" : result ? "Refresh summary" : "Summarise the last 7 days"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Covers new leads and portfolio checkup topics. Names, phone numbers and emails are not
          sent to the AI.
        </p>
      </div>
      {result && !result.ok && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {result.error}
        </p>
      )}
      {d && (
        <p className="text-sm text-muted-foreground" data-testid="summary-week">
          {d.from} to {d.to} · {d.total} new {d.total === 1 ? "lead" : "leads"} · {d.checkups}{" "}
          checkup {d.checkups === 1 ? "request" : "requests"}
          {d.averageScore === null ? "" : ` · average score ${d.averageScore} / 100`}
        </p>
      )}
      {result?.ok && (
        <Card className="space-y-2">
          <h3 className="font-semibold">This week in brief</h3>
          <p className="whitespace-pre-line leading-relaxed" data-testid="summary-text">
            {result.text}
          </p>
          {result.flagged.length > 0 && (
            <p className="text-sm font-medium text-destructive">
              Compliance flag: {result.flagged.join(", ")}. Reword before sharing this text.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Written by AI from the counts below, for internal use only. Check it against the Leads
            tab before acting on it.
          </p>
        </Card>
      )}
      {d && d.total > 0 && (
        <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Counts title="Checkup topics" rows={d.topics} />
          <Counts title="Lead type" rows={d.kinds} />
          <Counts title="Interest" rows={d.interests} />
          <Counts title="City" rows={d.cities} />
        </div>
      )}
    </div>
  );
}

function Admin() {
  const [state, setState] = useState<"loading" | "out" | "denied" | "in">("loading");
  const check = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return setState("out");
    const { data } = await db
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    setState(data ? "in" : "denied");
  }, []);
  useEffect(() => {
    void check();
  }, [check]);
  if (state === "loading")
    return (
      <Section>
        <p>Loading…</p>
      </Section>
    );
  if (state === "out") return <Login onDone={check} />;
  if (state === "denied")
    return (
      <Section title="No admin access">
        <p className="text-muted-foreground">This account is not on the admin list.</p>
        <Button
          className="mt-4 rounded-full"
          onClick={async () => {
            await supabase.auth.signOut();
            setState("out");
          }}
        >
          Sign out
        </Button>
      </Section>
    );
  return (
    <Section title="Admin">
      <Tabs defaultValue="leads">
        <TabsList className="mb-6 h-auto flex-wrap justify-start gap-1 rounded-2xl">
          {["summary", "leads", "bookings", "tickets", "investors", "testimonials", "articles", "settings", "checker", "audit"].map(
            (t) => (
              <TabsTrigger key={t} value={t} className="rounded-xl capitalize">
                {t === "summary"
                  ? "Weekly summary"
                  : t === "checker"
                    ? "Content checker"
                    : t === "audit"
                      ? "Audit log"
                      : t}
              </TabsTrigger>
            ),
          )}
        </TabsList>
        <TabsContent value="summary">
          <WeeklySummary />
        </TabsContent>
        <TabsContent value="leads">
          <Inbox
            table="leads"
            statuses={["New", "Contacted", "Converted", "Closed"]}
            cols={["created_at", "kind", "name", "mobile", "email", "city", "interest", "message"]}
          />
        </TabsContent>
        <TabsContent value="bookings">
          <Inbox
            table="bookings"
            statuses={["Pending", "Confirmed", "Completed", "Cancelled"]}
            cols={["slot_date", "slot_time", "mode", "name", "mobile", "email", "purpose"]}
          />
        </TabsContent>
        <TabsContent value="tickets">
          <Inbox
            table="support_tickets"
            statuses={["New", "In progress", "Resolved"]}
            cols={["created_at", "request_type", "name", "mobile", "email", "details"]}
          />
        </TabsContent>
        <TabsContent value="investors">
          <Inbox
            table="profiles"
            statuses={[]}
            cols={["created_at", "full_name", "mobile", "city"]}
          />
        </TabsContent>
        <TabsContent value="testimonials">
          <Testimonials />
        </TabsContent>
        <TabsContent value="articles">
          <Articles />
        </TabsContent>
        <TabsContent value="settings">
          <SettingsEditor />
        </TabsContent>
        <TabsContent value="checker">
          <Checker />
        </TabsContent>
        <TabsContent value="audit">
          <Audit />
        </TabsContent>
      </Tabs>
      <Button
        variant="outline"
        className="mt-8 rounded-full"
        onClick={async () => {
          await supabase.auth.signOut();
          setState("out");
        }}
      >
        Sign out
      </Button>
    </Section>
  );
}
