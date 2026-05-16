import { redirect } from "next/navigation";
import { requireSuperadmin } from "@/lib/auth/session";

export default async function SuperadminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSuperadmin();
  if (!session) redirect("/superadmin/login");
  return <>{children}</>;
}
