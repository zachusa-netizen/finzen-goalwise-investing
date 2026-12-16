import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { findProhibited } from "./compliance";
import {
  SUMMARY_INSTRUCTIONS,
  buildDigest,
  digestPrompt,
  weekStart,
  type WeeklySummaryResult,
} from "./weekly-summary";

/** `db` is the signed-in caller's client, so row-level security still decides what is read. */
export async function makeWeeklySummary(
  db: SupabaseClient<Database>,
  userId: string,
): Promise<WeeklySummaryResult> {
  const { data: isAdmin } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!isAdmin) return { ok: false, error: "This account is not on the admin list." };

  const now = new Date();
  const { data, error } = await db
    .from("leads")
    .select("created_at,kind,city,interest,message")
    .gte("created_at", weekStart(now).toISOString())
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) return { ok: false, error: "The leads could not be read. Please try again." };

  const digest = buildDigest(data ?? [], now);
  if (digest.total === 0) {
    return { ok: true, digest, text: "No new leads came in over the last 7 days.", flagged: [] };
  }

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: SUMMARY_INSTRUCTIONS,
      input: digestPrompt(digest),
    });
    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    text = text.trim();
    if (!text) return { ok: false, digest, error: "The summary came back empty. Please try again." };
    return { ok: true, digest, text, flagged: findProhibited(text) };
  } catch (e) {
    if (!(e instanceof GatewayError)) throw e;
    console.error("weekly summary failed", e.code, e.httpStatus, e.ids);
    const error =
      e.code === "payment_required"
        ? "The workspace is out of AI credits, so the summary could not be written. The figures below are still correct."
        : e.code === "rate_limited"
          ? "The AI service is busy. Please try again in a few minutes."
          : "The summary could not be written just now. The figures below are still correct.";
    return { ok: false, digest, error };
  }
}
