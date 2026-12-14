import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { DEFAULT_SETTINGS, mergeSettings, type SiteSettings } from "./site";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function loadSite(): Promise<SiteSettings> {
  try {
    const { data, error } = await publicClient().from("site_settings").select("key,value");
    if (error || !data) return DEFAULT_SETTINGS;
    return mergeSettings(data);
  } catch (e) {
    console.error("site settings unavailable", e);
    return DEFAULT_SETTINGS;
  }
}

export async function loadTestimonials() {
  const { data } = await publicClient()
    .from("testimonials")
    .select("id,name,city,duration,quote")
    .eq("consent_received", true)
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(30);
  return data ?? [];
}

export async function loadPosts(limit: number) {
  const { data } = await publicClient()
    .from("posts")
    .select("id,title,slug,category,excerpt,author,reading_minutes,published_at")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function loadPost(slug: string) {
  const { data } = await publicClient()
    .from("posts")
    .select(
      "title,slug,category,excerpt,body,author,reading_minutes,published_at,seo_title,seo_description",
    )
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  return data;
}

export async function loadBookedSlots(day: string): Promise<string[]> {
  // Server-only lookup: visitors cannot call booked_slots directly.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.rpc("booked_slots", { _day: day });
  return (data ?? []) as string[];
}
