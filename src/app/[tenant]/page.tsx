import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { DigitalMenu } from "@/components/menu/DigitalMenu";
import { createClient } from "@/lib/supabase/server";
import { fetchTenantMenu } from "@/lib/tenant/queries";
import { resolveTenantSlug } from "@/lib/tenant/resolve";
import type { Metadata } from "next";

type Props = { params: Promise<{ tenant: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tenant: routeSlug } = await params;
  const supabase = await createClient();
  const menu = await fetchTenantMenu(supabase, routeSlug);
  if (!menu) return { title: "Menú no encontrado" };
  return {
    title: menu.settings?.meta_title ?? `${menu.tenant.name} · Menú`,
    description:
      menu.settings?.meta_description ??
      menu.tenant.tagline ??
      `Menú digital de ${menu.tenant.name}`,
  };
}

export default async function TenantMenuPage({ params }: Props) {
  const { tenant: routeSlug } = await params;
  const headerStore = await headers();
  const slug = resolveTenantSlug(routeSlug, headerStore.get("x-tenant-slug"));
  if (!slug) notFound();

  const supabase = await createClient();
  const menu = await fetchTenantMenu(supabase, slug);
  if (!menu) notFound();

  return <DigitalMenu menu={menu} />;
}
