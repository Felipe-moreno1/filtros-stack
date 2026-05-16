"use client";

import { useRef, useState } from "react";
import { isWebpFileName, isWebpMime } from "@/lib/storage/webp";

type Props = {
  tenantSlug: string;
  categorySlug: string;
  itemSlug: string;
  itemId: string;
  onUploaded: (url: string) => void;
};

export function WebpUpload({ tenantSlug, categorySlug, itemSlug, itemId, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!isWebpFileName(file.name) || !isWebpMime(file.type)) {
      setError("Solo archivos .webp (image/webp). Convierte tu imagen antes de subir.");
      e.target.value = "";
      return;
    }

    setLoading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("tenantSlug", tenantSlug);
    form.append("categorySlug", categorySlug);
    form.append("itemSlug", itemSlug);
    form.append("itemId", itemId);

    const res = await fetch("/api/upload", { method: "POST", body: form });
    const json = await res.json();

    if (!res.ok) {
      setError(json.error ?? "Error al subir");
      setLoading(false);
      e.target.value = "";
      return;
    }

    onUploaded(json.url);
    setLoading(false);
    e.target.value = "";
  }

  return (
    <div className="space-y-1">
      <input
        ref={inputRef}
        type="file"
        accept="image/webp,.webp"
        className="hidden"
        onChange={handleChange}
      />
      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-50"
      >
        {loading ? "Subiendo…" : "Subir .webp"}
      </button>
      <p className="text-[10px] text-zinc-400">Solo WebP · máx. 5 MB</p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
