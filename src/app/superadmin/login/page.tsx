import { LoginForm } from "@/components/auth/LoginForm";

export default function SuperadminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      <LoginForm title="Superadmin" redirectTo="/superadmin" />
    </main>
  );
}
