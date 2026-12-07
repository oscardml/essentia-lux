import type { EmailOtpType } from "@supabase/supabase-js";

const VALID_EMAIL_OTP_TYPES = [
  "signup",
  "recovery",
  "invite",
  "magiclink",
  "email_change",
  "email",
] as const satisfies readonly EmailOtpType[];

export function isValidEmailOtpType(value: unknown): value is EmailOtpType {
  return (
    typeof value === "string" &&
    (VALID_EMAIL_OTP_TYPES as readonly string[]).includes(value)
  );
}

/**
 * Garantiza que `next` sea una ruta interna relativa para evitar redirecciones abiertas.
 */
export function sanitizeAuthNextPath(
  rawNext: string | null | undefined,
  fallback: string
): string {
  if (typeof rawNext !== "string") return fallback;
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }
  return trimmed;
}

export function getDefaultAuthNextPath(type: EmailOtpType | null): string {
  return type === "recovery" ? "/restablecer-contrasena" : "/mi-cuenta";
}

export function getAuthErrorRedirectPath(
  nextPath: string,
  type: EmailOtpType | null
): string {
  return nextPath.startsWith("/restablecer-contrasena") || type === "recovery"
    ? "/recuperar-contrasena?error=enlace_invalido"
    : "/login?error=enlace_invalido";
}

/**
 * Construye la ruta intermedia `/auth/confirmar` para exigir confirmación por POST
 * y evitar que escáneres de correo (Safe Links, previsualizadores móviles) consuman el OTP en GET.
 */
export function buildAuthConfirmPath(params: {
  tokenHash: string;
  type: EmailOtpType;
  next: string;
}): string {
  const search = new URLSearchParams({
    token_hash: params.tokenHash,
    type: params.type,
    next: params.next,
  });
  return `/auth/confirmar?${search.toString()}`;
}
