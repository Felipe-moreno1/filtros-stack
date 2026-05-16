import { SuperadminPanel } from "@/components/superadmin/SuperadminPanel";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function SuperadminPage() {
  const supabase = createAdminClient();
  const { data: tenants } = await supabase
    .from("tenants")
    .select("*, memberships(*)")
    .order("created_at", { ascending: false });

  return <SuperadminPanel tenants={tenants ?? []} />;
}
