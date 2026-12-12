import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error("Sign-in failed. Check your email and password.");
    else onDone();
  };
  return (
    <Section title="Admin sign in">
      <Card className="max-w-md space-y-3">
        <label className="block text-sm font-medium">
          Email
          <Input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Button className="rounded-full" disabled={busy || !email || !password} onClick={submit}>
          Sign in
        </Button>
        <p className="text-xs text-muted-foreground">
          Only emails listed in the admin_emails table get admin access.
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
              {[...cols, "status"].map((c) => (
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
                <td className="px-3 py-2">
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
          {["leads", "bookings", "tickets", "testimonials", "settings", "checker", "audit"].map(
            (t) => (
              <TabsTrigger key={t} value={t} className="rounded-xl capitalize">
                {t === "checker" ? "Content checker" : t === "audit" ? "Audit log" : t}
              </TabsTrigger>
            ),
          )}
        </TabsList>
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
        <TabsContent value="testimonials">
          <Testimonials />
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
