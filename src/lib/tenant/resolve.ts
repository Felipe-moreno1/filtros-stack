const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function sanitizeSlug(input: string): string | null {
  const slug = input.trim().toLowerCase();
  if (!slug || !SLUG_RE.test(slug)) return null;
  return slug;
}

/** Extrae slug desde subdominio: restaurante-a.midominio.com */
export function slugFromHost(host: string, rootDomain: string): string | null {
  const hostname = host.split(":")[0].toLowerCase();
  const root = rootDomain.split(":")[0].toLowerCase();

  if (hostname === root || hostname === `www.${root}`) return null;
  if (!hostname.endsWith(`.${root}`)) return null;

  const sub = hostname.slice(0, -(root.length + 1));
  if (!sub || sub.includes(".")) return null;
  return sanitizeSlug(sub);
}

/** Prioridad: header inyectado por middleware → param de ruta */
export function resolveTenantSlug(
  routeSlug: string | undefined,
  headerSlug: string | null,
): string | null {
  if (headerSlug) return sanitizeSlug(headerSlug);
  if (routeSlug) return sanitizeSlug(routeSlug);
  return null;
}
