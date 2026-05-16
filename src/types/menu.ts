import type { Database } from "./database";

export type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
export type Membership = Database["public"]["Tables"]["memberships"]["Row"];
export type TenantSettings = Database["public"]["Tables"]["tenant_settings"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type CategoryWithItems = Category & { items: MenuItem[] };

export type TenantMenu = {
  tenant: Tenant;
  settings: TenantSettings | null;
  categories: CategoryWithItems[];
};

export type TenantWithMembership = Tenant & {
  membership: Membership | null;
};

export function formatPrice(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency }).format(cents / 100);
}

export function membershipIsActive(m: Membership | null): boolean {
  if (!m?.is_active) return false;
  if (!m.expires_at) return true;
  return new Date(m.expires_at) > new Date();
}
