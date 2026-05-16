"use client";

import { useState } from "react";
import Link from "next/link";
import { membershipIsActive, type Membership, type Tenant } from "@/types/menu";

type TenantRow = Tenant & { memberships: Membership | Membership[] | null };

type Props = {
  tenants: TenantRow[];
};

export function SuperadminPanel({ tenants: initial }: Props) {
  const [tenants, setTenants] = useState(initial);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  function getMembership(row: TenantRow): Membership | null {
    const m = row.memberships;
    if (!m) return null;
    return Array.isArray(m) ? m[0] ?? null : m;
  }

  async function toggleMembership(tenantId: string, next: boolean) {
    setLoadingId(tenantId);
    const res = await fetch("/api/superadmin/membership", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId, isActive: next }),
    });
    const json = await res.json();
    setLoadingId(null);

    if (!res.ok) {
      alert(json.error ?? "Error");
      return;
    }

    setTenants((prev) =>
      prev.map((t) =>
        t.id !== tenantId
          ? t
          : { ...t, memberships: json.membership },
      ),
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          Superadmin
        </p>
        <h1 className="text-2xl font-bold">Control de tenants y membresías</h1>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="overflow-hidden rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="px-4 py-3">Restaurante</th>
                <th className="px-4 py-3">Slug / URL</th>
                <th className="px-4 py-3">Membresía</th>
                <th className="px-4 py-3">Panel admin</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => {
                const m = getMembership(t);
                const active = membershipIsActive(m);
                return (
                  <tr key={t.id} className="border-t border-zinc-800">
                    <td className="px-4 py-3 font-medium">{t.name}</td>
                    <td className="px-4 py-3">
                      <Link href={`/${t.slug}`} className="text-emerald-400 hover:underline">
                        /{t.slug}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          active ? "bg-emerald-900 text-emerald-300" : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {active ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {active ? (
                        <Link href={`/${t.slug}/admin`} className="text-amber-400 hover:underline">
                          /{t.slug}/admin
                        </Link>
                      ) : (
                        <span className="text-zinc-600">Bloqueado</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={loadingId === t.id}
                        onClick={() => toggleMembership(t.id, !active)}
                        className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
                      >
                        {loadingId === t.id
                          ? "…"
                          : active
                            ? "Revocar membresía"
                            : "Activar membresía"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
