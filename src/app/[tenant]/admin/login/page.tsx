import { LoginForm } from "@/components/auth/LoginForm";

type Props = { params: Promise<{ tenant: string }> };

export default async function TenantAdminLoginPage({ params }: Props) {
  const { tenant } = await params;
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <LoginForm
        title="Panel del restaurante"
        redirectTo={`/${tenant}/admin`}
      />
    </main>
  );
}
