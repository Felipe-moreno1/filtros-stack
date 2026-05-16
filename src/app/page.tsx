import Link from "next/link";

const DEMO = "la-cocina";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-emerald-600">
        Menu SaaS
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Menús digitales multi-restaurante
      </h1>
      <p className="mt-3 text-zinc-600">
        QR en mesa → menú público. Membresía → panel admin. Superadmin → control total.
      </p>

      <div className="mt-8 flex w-full flex-col gap-3">
        <Link
          href={`/${DEMO}`}
          className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Menú demo · /{DEMO}
        </Link>
        <Link
          href={`/${DEMO}/admin`}
          className="rounded-full border border-zinc-200 px-6 py-3 text-sm font-medium hover:bg-white"
        >
          Panel admin (requiere membresía)
        </Link>
        <Link
          href="/superadmin"
          className="text-sm text-zinc-500 hover:text-amber-600"
        >
          Superadmin →
        </Link>
      </div>

      <p className="mt-8 text-xs text-zinc-400">
        Subdominio: <code>{DEMO}.tudominio.com</code>
      </p>
    </main>
  );
}
