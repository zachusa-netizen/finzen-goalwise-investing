import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { makeWeeklySummary } from "./admin.server";

/** Admin only: the role is checked on the server before any lead is read. */
export const weeklySummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => makeWeeklySummary(context.supabase, context.userId));
