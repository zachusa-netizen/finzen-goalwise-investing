import { Link } from "@tanstack/react-router";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/lib/i18n";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  options?: readonly string[];
  required?: boolean;
  autoComplete?: string;
  initial?: string;
};

export const CONSENT_TEXT =
  "I agree to be contacted by Finzen via call/WhatsApp/email regarding my enquiry and have read the";

export function SmartForm<T>({
  fields,
  schema,
  extra,
  onSubmit,
  submitLabel,
  success,
  consentLabel,
  canSubmit = true,
  children,
}: {
  fields: FieldDef[];
  schema: z.ZodType<T>;
  extra?: Record<string, unknown>;
  onSubmit: (data: T) => Promise<{ ok: boolean; error?: string }>;
  submitLabel: string;
  success: ReactNode;
  consentLabel?: string;
  canSubmit?: boolean;
  children?: ReactNode;
}) {
  const uid = useId();
  const { tx } = useT();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.initial ?? ""])),
  );
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [failure, setFailure] = useState("");

  if (state === "done") {
    return (
      <div role="status" className="flex gap-3 rounded-2xl bg-lime-soft p-5">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div className="text-sm">{typeof success === "string" ? tx(success) : success}</div>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const parsed = schema.safeParse({ ...values, ...extra, consent, trap });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setFailure("");
    setState("sending");
    try {
      const res = await onSubmit(parsed.data);
      if (res.ok) setState("done");
      else {
        setFailure(res.error ?? "Something went wrong. Please try again.");
        setState("idle");
      }
    } catch {
      setFailure("Something went wrong. Please try again.");
      setState("idle");
    }
  };

  const set = (name: string, v: string) => setValues((s) => ({ ...s, [name]: v }));
  const inputCls = "h-11 rounded-xl bg-background";

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `${uid}-${f.name}`;
          const err = errors[f.name];
          const common = {
            id,
            name: f.name,
            value: values[f.name] ?? "",
            "aria-invalid": err ? true : undefined,
            "aria-describedby": err ? `${id}-err` : undefined,
          };
          return (
            <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
              <Label htmlFor={id} className="mb-1.5 block">
                {tx(f.label)}
                {f.required && <span aria-hidden> *</span>}
              </Label>
              {f.type === "textarea" ? (
                <Textarea
                  {...common}
                  rows={4}
                  maxLength={1000}
                  className="rounded-xl bg-background"
                  onChange={(e) => set(f.name, e.target.value)}
                />
              ) : f.type === "select" ? (
                <select
                  {...common}
                  className={`${inputCls} w-full border border-input px-3 text-sm`}
                  onChange={(e) => set(f.name, e.target.value)}
                >
                  <option value="">{tx("Select…")}</option>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>
                      {tx(o)}
                    </option>
                  ))}
                </select>
              ) : f.type === "tel" ? (
                <div className="flex">
                  <span className="flex h-11 items-center rounded-l-xl border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                    +91
                  </span>
                  <Input
                    {...common}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    className={`${inputCls} rounded-l-none`}
                    onChange={(e) => set(f.name, e.target.value.replace(/\D/g, ""))}
                  />
                </div>
              ) : (
                <Input
                  {...common}
                  type={f.type ?? "text"}
                  autoComplete={f.autoComplete}
                  className={inputCls}
                  onChange={(e) => set(f.name, e.target.value)}
                />
              )}
              {err && (
                <p id={`${id}-err`} className="mt-1 text-sm text-destructive">
                  {tx(err)}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {children}
      {/* Honeypot: people never see or fill this. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Company website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
        </label>
      </div>
      <div>
        <div className="flex items-start gap-3">
          <Checkbox
            id={`${uid}-consent`}
            checked={consent}
            onCheckedChange={(v) => setConsent(v === true)}
            aria-invalid={errors["consent"] ? true : undefined}
            className="mt-0.5"
          />
          <Label
            htmlFor={`${uid}-consent`}
            className="text-sm font-normal leading-relaxed text-muted-foreground"
          >
            {consentLabel ? (
              tx(consentLabel)
            ) : (
              <>
                {tx(CONSENT_TEXT)}{" "}
                <Link
                  to="/legal/$page"
                  params={{ page: "privacy" }}
                  className="font-medium text-foreground underline underline-offset-2"
                >
                  {tx("Privacy Policy")}
                </Link>
                .
              </>
            )}
          </Label>
        </div>
        {errors["consent"] && <p className="mt-1 text-sm text-destructive">{tx(errors["consent"])}</p>}
      </div>
      {failure && (
        <p role="alert" className="text-sm text-destructive">
          {tx(failure)}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        className="rounded-full"
        disabled={state === "sending" || !canSubmit}
      >
        {tx(state === "sending" ? "Sending…" : submitLabel)}
      </Button>
      <p className="text-xs text-muted-foreground">
        {tx("Never share OTP, PIN or passwords. Finzen never asks for these.")}
      </p>
    </form>
  );
}
