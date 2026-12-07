const ALLOWED_PRODUCTION_URL = "https://www.essluxam.com";

function isTrustedHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  if (
    normalized === "www.essluxam.com" ||
    normalized === "essluxam.com" ||
    normalized === "localhost" ||
    normalized === "127.0.0.1"
  ) {
    return true;
  }

  const envHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter(Boolean)
    .map((v) => v!.toLowerCase());

  if (envHosts.includes(normalized)) {
    return true;
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (configuredSiteUrl) {
    try {
      if (new URL(configuredSiteUrl).hostname.toLowerCase() === normalized) {
        return true;
      }
    } catch {
      // Ignorar NEXT_PUBLIC_SITE_URL malformada y aplicar fallback seguro.
    }
  }

  return false;
}

/**
 * Resuelve la URL base fiable para enlaces sensibles de autenticación (recuperación y registro),
 * evitando inyecciones de cabecera `Origin` o `Host` de dominios externos.
 */
export function getTrustedAuthSiteUrl(request: Request): string {
  const originHeader = request.headers.get("origin");
  if (originHeader) {
    try {
      const parsed = new URL(originHeader);
      if (
        (parsed.protocol === "https:" || parsed.protocol === "http:") &&
        isTrustedHostname(parsed.hostname)
      ) {
        return parsed.origin;
      }
    } catch {
      // Continuar con el siguiente origen candidato.
    }
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      return new URL(process.env.NEXT_PUBLIC_SITE_URL).origin;
    } catch {
      // Fallback canónico de producción.
    }
  }

  return ALLOWED_PRODUCTION_URL;
}
