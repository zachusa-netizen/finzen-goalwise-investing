import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

function Portal() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
        title={`Welcome${form.full_name ? `, ${form.full_name}` : ""}`}
        intro={`Signed in as ${user.email ?? "your account"}.`}
      />
      <Section>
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
        <Button variant="outline" className="mt-8 rounded-full" onClick={signOut}>
          Sign out
        </Button>
      </Section>
    </>
  );
}
