import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const SESSION_USER_KEY = ["session-user"] as const;

/** The signed-in user for showing or hiding controls; access itself is enforced by the database. */
export function useSessionUser() {
  return useQuery({
    queryKey: SESSION_USER_KEY,
    queryFn: async () => (await supabase.auth.getSession()).data.session?.user ?? null,
    staleTime: Infinity,
  });
}
