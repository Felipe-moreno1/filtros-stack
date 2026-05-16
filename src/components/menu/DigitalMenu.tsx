"use client";

import type { TenantMenu } from "@/types/menu";
import { useActiveCategory } from "@/hooks/useActiveCategory";
import { CategoryNav } from "./CategoryNav";
import { MenuHeader } from "./MenuHeader";
import { ProductGrid } from "./ProductGrid";

type Props = {
  menu: TenantMenu;
};

export function DigitalMenu({ menu }: Props) {
  const { tenant, categories, settings } = menu;
  const showPrices = settings?.show_prices ?? true;
  const showAllergens = settings?.show_allergens ?? true;
  const categoryIds = categories.map((c) => c.id);
  const { activeId, scrollTo } = useActiveCategory(categoryIds);

  return (
    <div
      className="min-h-screen bg-zinc-50"
      style={
        {
          "--tenant-primary": tenant.primary_color,
          "--tenant-accent": tenant.accent_color,
        } as React.CSSProperties
      }
    >
      <MenuHeader tenant={tenant} />

      {categories.length > 0 && (
        <CategoryNav
          categories={categories}
          activeId={activeId}
          primaryColor={tenant.primary_color}
          onSelect={scrollTo}
        />
      )}

      {categories.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">Menú en preparación.</p>
      ) : (
        <ProductGrid
          categories={categories}
          primaryColor={tenant.primary_color}
          showPrices={showPrices}
          showAllergens={showAllergens}
        />
      )}

      <footer className="border-t border-zinc-200 bg-white py-6 text-center text-xs text-zinc-400">
        Menú digital · {tenant.name}
      </footer>
    </div>
  );
}
