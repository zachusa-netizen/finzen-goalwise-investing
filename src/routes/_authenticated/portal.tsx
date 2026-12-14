import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CasReports } from "@/components/portal/CasReports";
import { Goals, GoalsSummary, NetWorth, WorthSummary } from "@/components/portal/Planner";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SESSION_USER_KEY } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/portal")({
  head: () => ({
    meta: [{ title: "My portal | Finzen" }, { name: "robots", content: "noindex" }],
  }),
  component: Portal,
});

const FIELDS = [
  ["full_name", "Full name", "name"],
  ["mobile", "Mobile number", "tel"],
  ["city", "City", "address-level2"],
] as const;

const TABS = [
  ["dashboard", "Dashboard"],
  ["goals", "Goals"],
  ["worth", "Net worth"],
  ["reports", "Portfolio reports"],
  ["details", "My details"],
] as const;

function Portal() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<string>("dashboard");
  const [form, setForm] = useState({ full_name: "", mobile: "", city: "" });
  const [busy, setBusy] = useState(false);

  const profile = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name,mobile,city")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (profile.data) setForm(profile.data);
  }, [profile.data]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, ...form, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) toast.error("We could not save your details. Please try again.");
    else {
      toast.success("Your details are saved.");
      void queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
    }
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    queryClient.setQueryData(SESSION_USER_KEY, null);
    void navigate({ to: "/auth", replace: true });
  };

  return (
    <>
      <PageHero
        eyebrow="Investor portal"
        title={`Welcome${profile.data?.full_name ? `, ${profile.data.full_name}` : ""}`}
        intro={`Signed in as ${user.email ?? "your account"}.`}
      />
      <Section>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="no-print mb-6 h-auto flex-wrap justify-start gap-1 rounded-2xl">
            {TABS.map(([v, label]) => (
              <TabsTrigger key={v} value={v} className="rounded-xl">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <WorthSummary userId={user.id} />
            <div className="grid gap-4 md:grid-cols-3">
              <GoalsSummary userId={user.id} />
              <Card>
                <h2 className="font-bold">Portfolio reports</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  See your holdings, capital gains and tax figures from your account statement.
                </p>
                <Button
                  variant="outline"
                  className="mt-4 rounded-full"
                  onClick={() => setTab("reports")}
                >
                  Open reports
                </Button>
              </Card>
              <Card>
                <h2 className="font-bold">Invest</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start a SIP or lumpsum request, or ask about fixed deposits and Pre-IPO shares.
                </p>
                <Button asChild className="mt-4 rounded-full">
                  <Link to="/invest">Go to Invest</Link>
                </Button>
              </Card>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" className="rounded-full" onClick={() => setTab("goals")}>
                Plan a goal
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => setTab("worth")}>
                Update net worth
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/contact">Book a call</Link>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="goals">
            <Goals userId={user.id} />
          </TabsContent>

          <TabsContent value="worth">
            <NetWorth userId={user.id} />
          </TabsContent>

          <TabsContent value="reports">
            <CasReports full />
          </TabsContent>

          <TabsContent value="details">
            <Card className="max-w-xl">
              <h2 className="text-xl font-bold">Your details</h2>
              <form onSubmit={save} className="mt-4 space-y-4">
                {FIELDS.map(([key, label, auto]) => (
                  <div key={key}>
                    <Label htmlFor={`p-${key}`} className="mb-1.5 block">
                      {label}
                    </Label>
                    <Input
                      id={`p-${key}`}
                      autoComplete={auto}
                      maxLength={key === "mobile" ? 10 : 100}
                      value={form[key]}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      className="h-11 rounded-xl bg-background"
                    />
                  </div>
                ))}
                <Button type="submit" className="rounded-full" disabled={busy}>
                  Save details
                </Button>
              </form>
              <p className="mt-4 text-xs text-muted-foreground">
                Never share OTP, PIN or passwords. Finzen never asks for these.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
        <Button variant="outline" className="no-print mt-8 rounded-full" onClick={signOut}>
          Sign out
        </Button>
      </Section>
    </>
  );
}
