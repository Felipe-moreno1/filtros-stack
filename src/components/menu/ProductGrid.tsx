"use client";

import type { CategoryWithItems } from "@/types/menu";
import { ProductCard } from "./ProductCard";

type Props = {
  categories: CategoryWithItems[];
  primaryColor: string;
  showPrices?: boolean;
  showAllergens?: boolean;
};

export function ProductGrid({
  categories,
  primaryColor,
  showPrices = true,
  showAllergens = true,
}: Props) {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-8">
      {categories.map((category) => (
        <section
          key={category.id}
          id={`category-${category.id}`}
          aria-labelledby={`heading-${category.id}`}
        >
          <h2
            id={`heading-${category.id}`}
            className="mb-4 text-xl font-bold tracking-tight text-zinc-900"
          >
            {category.name}
          </h2>

          {category.items.length === 0 ? (
            <p className="text-sm text-zinc-400">Sin platos disponibles en esta categoría.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-1">
              {category.items.map((item, i) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  primaryColor={primaryColor}
                  index={i}
                  showPrices={showPrices}
                  showAllergens={showAllergens}
                />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
