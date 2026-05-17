import { NextRequest, NextResponse } from "next/server";
import { assertCanManageTenant } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";
import {
  buildImagePath,
  isWebpBuffer,
  isWebpFileName,
  isWebpMime,
  MAX_WEBP_BYTES,
} from "@/lib/storage/webp";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  const tenantSlug = String(form.get("tenantSlug") ?? "");
  const categorySlug = String(form.get("categorySlug") ?? "");
  const itemSlug = String(form.get("itemSlug") ?? "");
  const itemId = String(form.get("itemId") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Archivo requerido" }, { status: 400 });
  }

  if (!isWebpFileName(file.name) || !isWebpMime(file.type)) {
    return NextResponse.json(
      { error: "Solo se permiten imágenes .webp (image/webp)" },
      { status: 400 },
    );
  }

  if (file.size > MAX_WEBP_BYTES) {
    return NextResponse.json({ error: "Máximo 5 MB por imagen" }, { status: 400 });
  }

  const buffer = await file.arrayBuffer();
  if (!isWebpBuffer(buffer)) {
    return NextResponse.json(
      { error: "El archivo no es un WebP válido" },
      { status: 400 },
    );
  }

  const { data: tenant } = await (supabase.from("tenants") as any)
    .select("id, slug")
    .eq("slug", tenantSlug)
    .maybeSingle();

  if (!tenant || tenant.slug !== tenantSlug) {
    return NextResponse.json({ error: "Restaurante no encontrado" }, { status: 404 });
  }

  const allowed = await assertCanManageTenant(supabase, tenant.id, user.id);
  if (!allowed) {
    return NextResponse.json(
      { error: "Sin membresía activa o permisos insuficientes" },
      { status: 403 },
    );
  }

  const path = buildImagePath(tenantSlug, categorySlug, itemSlug);

  const { error: uploadError } = await supabase.storage
    .from("menu-images")
    .upload(path, buffer, {
      contentType: "image/webp",
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicUrl } = supabase.storage.from("menu-images").getPublicUrl(path);

  if (itemId) {
    await (supabase.from("menu_items") as any)
      .update({ image_url: publicUrl.publicUrl, image_path: path })
      .eq("id", itemId)
      .eq("tenant_id", tenant.id);
  }

  return NextResponse.json({ url: publicUrl.publicUrl, path });
}
