import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Garantiza que `next` sea una ruta interna relativa para evitar redirecciones abiertas. */
function sanitizeNextPath(rawNext: string | null, fallback: string): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const flowId = searchParams.get("sb_flow_id");

  const defaultNext =
    type === "recovery" ? "/restablecer-contrasena" : "/mi-cuenta";
  const nextPath = sanitizeNextPath(searchParams.get("next"), defaultNext);

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, request.url));
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, request.url));
    }
  } else if (flowId) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      return NextResponse.redirect(new URL(nextPath, request.url));
    }
  }

  const errorPath =
    nextPath.startsWith("/restablecer-contrasena") || type === "recovery"
      ? "/recuperar-contrasena?error=enlace_invalido"
      : "/login?error=enlace_invalido";

  return NextResponse.redirect(new URL(errorPath, request.url));
}
