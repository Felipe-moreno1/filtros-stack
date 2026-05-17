import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { TenantMenu, TenantSettings } from "@/types/menu";

type Client = any;

export async function fetchTenantBySlug(supabase: Client, slug: string) {
  return supabase.from("tenants").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
}

export async function fetchTenantMenu(supabase: Client, slug: string): Promise<TenantMenu | null> {
  const { data: tenant, error } = await fetchTenantBySlug(supabase, slug);
  if (error || !tenant) return null;

  const { data: settings } = await supabase
    .from("tenant_settings")
    .select("*")
    .eq("tenant_id", tenant.id)
    .maybeSingle();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("tenant_id", tenant.id)
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });

  if (!categories?.length) {
    return { tenant, settings: settings as TenantSettings | null, categories: [] };
  }

  const { data: items } = await supabase
    .from("menu_items")
    .select("*")
    .eq("tenant_id", tenant.id)
    .eq("is_available", true)
    .in(
      "category_id",
      categories.map((c: any) => c.id),
    )
    .order("sort_order", { ascending: true });

  const categoriesWithItems = categories.map((cat: any) => ({
    ...cat,
    items: (items ?? []).filter((i: any) => i.category_id === cat.id),
  }));

  return {
    tenant,
    settings: settings as TenantSettings | null,
    categories: categoriesWithItems,
  };
}

/** Menú completo para panel admin (incluye platos no disponibles) */
export async function fetchTenantMenuAdmin(
  supabase: Client,
  slug: string,
): Promise<TenantMenu | null> {
  const { data: tenant } = await supabase.from("tenants").select("*").eq("slug", slug).maybeSingle();
  if (!tenant) return null;

  const { data: settings } = await supabase
    .from("tenant_settings")
    .select("*")
    .eq("tenant_id", tenant.id)
    .maybeSingle();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("tenant_id", tenant.id)
    .order("sort_order", { ascending: true });

  if (!categories?.length) {
    return { tenant, settings: settings as TenantSettings | null, categories: [] };
  }

  const { data: items } = await supabase
    .from("menu_items")
    .select("*")
    .eq("tenant_id", tenant.id)
    .in(
      "category_id",
      categories.map((c: any) => c.id),
    )
    .order("sort_order", { ascending: true });

  return {
    tenant,
    settings: settings as TenantSettings | null,
    categories: categories.map((cat: any) => ({
      ...cat,
      items: (items ?? []).filter((i: any) => i.category_id === cat.id),
    })),
  };
}
