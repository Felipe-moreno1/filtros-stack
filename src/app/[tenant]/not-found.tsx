import Link from "next/link";

export default function TenantNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold">Restaurante no encontrado</h1>
      <p className="mt-2 text-zinc-500">Este local no existe o no está activo.</p>
      <Link href="/" className="mt-6 text-emerald-600 hover:underline">
        Volver al inicio
      </Link>
    </main>
  );
}
