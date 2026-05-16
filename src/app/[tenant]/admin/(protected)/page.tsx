import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { createClient } from "@/lib/supabase/server";
import { fetchTenantMenuAdmin } from "@/lib/tenant/queries";

type Props = { params: Promise<{ tenant: string }> };

export default async function TenantAdminPage({ params }: Props) {
  const { tenant: slug } = await params;
  const supabase = await createClient();
  const menu = await fetchTenantMenuAdmin(supabase, slug);
  if (!menu) notFound();

  return <AdminDashboard tenant={menu.tenant} categories={menu.categories} />;
}
