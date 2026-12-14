import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { GoogleButton } from "@/components/site/GoogleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionUser } from "@/hooks/use-session-user";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [{ title: "Investor login | Finzen" }, { name: "robots", content: "noindex" }],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const { data: user } = useSessionUser();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (user) void navigate({ to: "/portal", replace: true });
  }, [user, navigate]);

  const google = async () => {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if ("redirected" in result && result.redirected) return;
    setBusy(false);
    if (result.error) setError("Google sign-in did not complete. Please try again.");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    if (mode === "forgot") {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (err) setError("We could not send the reset email. Please check the address.");
      else setNotice("If that email has an account, a reset link is on its way.");
    } else if (mode === "signup") {
      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      if (err) setError(err.message);
      else if (!data.session) setNotice("Check your email and open the link to confirm your account.");
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError("That email and password do not match. Please try again.");
    }
    setBusy(false);
  };

  const title =
    mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Sign in";

  return (
    <>
      <PageHero
        eyebrow="Investor portal"
        title="Your goals and net worth in one place"
        intro="Sign in to keep track of your goals and what you own and owe. Finzen never asks for OTPs, PINs or bank passwords."
      />
      <Section>
        <Card className="mx-auto max-w-md space-y-5">
          <h2 className="text-xl font-bold">{title}</h2>
          {mode !== "forgot" && (
            <>
              <GoogleButton onClick={google} disabled={busy} />
              <p className="text-center text-xs text-muted-foreground">or use your email</p>
            </>
          )}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="auth-email" className="mb-1.5 block">
                Email
              </Label>
              <Input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-xl bg-background"
              />
            </div>
            {mode !== "forgot" && (
              <div>
                <Label htmlFor="auth-password" className="mb-1.5 block">
                  Password
                </Label>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl bg-background"
                />
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-xl bg-lime-soft p-3 text-sm">
                {notice}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full rounded-full" disabled={busy}>
              {mode === "signup"
                ? "Create account"
                : mode === "forgot"
                  ? "Email me a reset link"
                  : "Sign in with email"}
            </Button>
          </form>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            {mode === "signin" ? (
              <>
                <button type="button" className="underline" onClick={() => setMode("signup")}>
                  Create an account
                </button>
                <button type="button" className="underline" onClick={() => setMode("forgot")}>
                  Forgot password?
                </button>
              </>
            ) : (
              <button type="button" className="underline" onClick={() => setMode("signin")}>
                Back to sign in
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            By continuing you agree to the{" "}
            <Link to="/legal/$page" params={{ page: "privacy" }} className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </Card>
      </Section>
    </>
  );
}
