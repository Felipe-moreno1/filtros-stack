const WEBP_MAGIC = [0x52, 0x49, 0x46, 0x46]; // RIFF
const WEBP_MARKER = [0x57, 0x45, 0x42, 0x50]; // WEBP at offset 8

export const MAX_WEBP_BYTES = 5 * 1024 * 1024; // 5 MB

export function isWebpFileName(name: string): boolean {
  return name.toLowerCase().endsWith(".webp");
}

export function isWebpMime(mime: string): boolean {
  return mime === "image/webp";
}

/** Validación primitiva del header WebP (RIFF....WEBP) */
export function isWebpBuffer(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false;
  const view = new Uint8Array(buffer);
  const riff = WEBP_MAGIC.every((b, i) => view[i] === b);
  const webp = WEBP_MARKER.every((b, i) => view[8 + i] === b);
  return riff && webp;
}

export function buildImagePath(
  tenantSlug: string,
  categorySlug: string,
  itemSlug: string,
): string {
  return `${tenantSlug}/${categorySlug}/${itemSlug}.webp`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
