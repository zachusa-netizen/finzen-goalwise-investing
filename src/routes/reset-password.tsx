import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Card, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [{ title: "Set a new password | Finzen" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery");
    void supabase.auth.getSession().then(({ data }) => setReady(fromLink || !!data.session));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError("We could not change the password. Please request a new reset link.");
    else setDone(true);
  };

  return (
    <Section title="Set a new password">
      <Card className="max-w-md space-y-4">
        {done ? (
          <p role="status">
            Your password is changed.{" "}
            <Link to="/portal" className="underline">
              Go to your portal
            </Link>
          </p>
        ) : ready === false ? (
          <p>
            This reset link is no longer valid.{" "}
            <Link to="/auth" className="underline">
              Request a new one
            </Link>
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="new-password" className="mb-1.5 block">
                New password
              </Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-xl bg-background"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="rounded-full" disabled={busy || ready === null}>
              Save new password
            </Button>
          </form>
        )}
      </Card>
    </Section>
  );
}
