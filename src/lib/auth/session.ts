import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/menu";

export async function getSession() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { user: null, profile: null, supabase };
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  return { user, profile: profile as Profile | null, supabase };
}

export async function requireUser() {
  const session = await getSession();
  if (!session.user) return null;
  return session;
}

export async function requireSuperadmin() {
  const session = await requireUser();
  if (!session?.profile?.is_superadmin) return null;
  return session;
}
