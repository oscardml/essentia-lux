import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  buildAuthConfirmPath,
  getAuthErrorRedirectPath,
  getDefaultAuthNextPath,
  isValidEmailOtpType,
  sanitizeAuthNextPath,
} from "@/lib/auth-redirect";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const validType = isValidEmailOtpType(rawType) ? rawType : null;
  const flowId = searchParams.get("sb_flow_id");

  const nextPath = sanitizeAuthNextPath(
    searchParams.get("next"),
    getDefaultAuthNextPath(validType)
  );

  // No verificamos `token_hash` en GET: los escáneres de enlaces de correo (Safe Links,
  // previsualizadores móviles) consumen peticiones GET antes que el navegador del cliente.
  if (tokenHash && validType) {
    const confirmPath = buildAuthConfirmPath({
      tokenHash,
      type: validType,
      next: nextPath,
    });
    return NextResponse.redirect(new URL(confirmPath, request.url), {
      headers: NO_STORE_HEADERS,
    });
  }

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, request.url), {
        headers: NO_STORE_HEADERS,
      });
    }
  } else if (flowId) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      return NextResponse.redirect(new URL(nextPath, request.url), {
        headers: NO_STORE_HEADERS,
      });
    }
  }

  const errorPath = getAuthErrorRedirectPath(nextPath, validType);
  return NextResponse.redirect(new URL(errorPath, request.url), {
    headers: NO_STORE_HEADERS,
  });
}
