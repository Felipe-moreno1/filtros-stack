"use client";

import Link from "next/link";
import { useState } from "react";
import { WebpUpload } from "./WebpUpload";
import { formatPrice, type CategoryWithItems, type Tenant } from "@/types/menu";

type Props = {
  tenant: Tenant;
  categories: CategoryWithItems[];
};

export function AdminDashboard({ tenant, categories: initial }: Props) {
  const [categories, setCategories] = useState(initial);

  function updateItemImage(categoryId: string, itemId: string, url: string) {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id !== categoryId
          ? cat
          : {
              ...cat,
              items: cat.items.map((item) =>
                item.id === itemId ? { ...item, image_url: url } : item,
              ),
            },
      ),
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
              Panel administrador
            </p>
            <h1 className="text-xl font-bold">{tenant.name}</h1>
          </div>
          <Link
            href={`/${tenant.slug}`}
            className="text-sm text-emerald-600 hover:underline"
            target="_blank"
          >
            Ver menú público →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          Membresía activa. Puedes editar platos y subir imágenes <strong>solo en formato .webp</strong>.
        </section>

        {categories.map((cat) => (
          <section key={cat.id}>
            <h2 className="mb-3 text-lg font-bold">{cat.name}</h2>
            <div className="space-y-3">
              {cat.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4"
                >
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-zinc-500">{item.description}</p>
                    <p className="mt-1 font-bold text-emerald-700">
                      {formatPrice(item.price_cents, item.currency)}
                    </p>
                  </div>
                  <WebpUpload
                    tenantSlug={tenant.slug}
                    categorySlug={cat.slug}
                    itemSlug={item.slug}
                    itemId={item.id}
                    onUploaded={(url) => updateItemImage(cat.id, item.id, url)}
                  />
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
