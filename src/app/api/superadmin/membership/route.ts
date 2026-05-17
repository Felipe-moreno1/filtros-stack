import { NextRequest, NextResponse } from "next/server";
import { requireSuperadmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: NextRequest) {
  const session = await requireSuperadmin();
  if (!session) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const body = await request.json();
  const tenantId = String(body.tenantId ?? "");
  const isActive = Boolean(body.isActive);

  if (!tenantId) {
    return NextResponse.json({ error: "tenantId requerido" }, { status: 400 });
  }

  const supabase = session.supabase as any;
  const { data, error } = await supabase
    .from("memberships")
    .update({
      is_active: isActive,
      started_at: isActive ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("tenant_id", tenantId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ membership: data });
}
