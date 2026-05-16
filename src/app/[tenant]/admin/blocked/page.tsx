import Link from "next/link";

type Props = { params: Promise<{ tenant: string }> };

export default async function AdminBlockedPage({ params }: Props) {
  const { tenant } = await params;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">Panel no disponible</h1>
      <p className="mt-3 max-w-md text-zinc-600">
        Tu restaurante no tiene una membresía activa. El menú público sigue visible
        para tus clientes; solo el panel de administración está desactivado.
      </p>
      <p className="mt-2 text-sm text-zinc-500">
        Contacta con nosotros para activar tu membresía y editar tu menú.
      </p>
      <Link
        href={`/${tenant}`}
        className="mt-8 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white"
      >
        Ver menú público
      </Link>
    </main>
  );
}
