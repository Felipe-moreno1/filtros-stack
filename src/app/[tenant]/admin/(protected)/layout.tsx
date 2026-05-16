import { redirect } from "next/navigation";
import { getTenantAccess } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";

type Props = {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
};

export default async function ProtectedAdminLayout({ children, params }: Props) {
  const { tenant: slug } = await params;
  const session = await getSession();

  if (!session.user) {
    redirect(`/${slug}/admin/login`);
  }

  const access = await getTenantAccess(session.supabase, slug, session.user.id);

  if (!access.tenant) redirect("/");

  if (!access.canAccessAdmin) {
    redirect(`/${slug}/admin/blocked`);
  }

  return <>{children}</>;
}
