import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { membershipIsActive, type Membership } from "@/types/menu";

type Client = SupabaseClient<Database>;

export async function getTenantAccess(supabase: Client, tenantSlug: string, userId: string) {
  const { data: tenant } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", tenantSlug)
    .maybeSingle();

  if (!tenant) {
    return {
      tenant: null,
      membership: null,
      canAccessAdmin: false,
      isMember: false,
      isSuperadmin: false,
      hasMembership: false,
    };
  }

  const [{ data: membership }, { data: profile }, { data: member }] = await Promise.all([
    supabase.from("memberships").select("*").eq("tenant_id", tenant.id).maybeSingle(),
    supabase.from("profiles").select("is_superadmin").eq("id", userId).maybeSingle(),
    supabase.from("tenant_members").select("id").eq("tenant_id", tenant.id).eq("user_id", userId).maybeSingle(),
  ]);

  const m = membership as Membership | null;
  const isSuperadmin = profile?.is_superadmin ?? false;
  const isMember = Boolean(member);
  const hasMembership = membershipIsActive(m);
  const canAccessAdmin = isSuperadmin || (isMember && hasMembership);

  return { tenant, membership: m, canAccessAdmin, isMember, isSuperadmin, hasMembership };
}

export async function assertCanManageTenant(
  supabase: Client,
  tenantId: string,
  userId: string,
): Promise<boolean> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_superadmin")
    .eq("id", userId)
    .maybeSingle();

  if (profile?.is_superadmin) return true;

  const { data: membership } = await supabase
    .from("memberships")
    .select("*")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (!membershipIsActive(membership)) return false;

  const { data: member } = await supabase
    .from("tenant_members")
    .select("id")
    .eq("tenant_id", tenantId)
    .eq("user_id", userId)
    .maybeSingle();

  return Boolean(member);
}
