import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import {
  getDefaultAuthNextPath,
  isValidEmailOtpType,
  sanitizeAuthNextPath,
} from "@/lib/auth-redirect";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
  Expires: "0",
  Pragma: "no-cache",
};

interface PendingCookie {
  name: string;
  value: string;
  options: CookieOptions;
}

export async function POST(request: NextRequest) {
  let body: {
    tokenHash?: unknown;
    type?: unknown;
    next?: unknown;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Solicitud no válida." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const tokenHash =
    typeof body.tokenHash === "string" ? body.tokenHash.trim() : "";
  const rawType = body.type;

  if (!tokenHash || !isValidEmailOtpType(rawType)) {
    return NextResponse.json(
      {
        ok: false,
        error: "El enlace no es válido o está incompleto.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const nextPath = sanitizeAuthNextPath(
    typeof body.next === "string" ? body.next : null,
    getDefaultAuthNextPath(rawType)
  );

  const pendingCookies: PendingCookie[] = [];
  let authHeaders: Record<string, string> = {};

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach((cookie) => {
            pendingCookies.push(cookie);
          });
          if (headers) {
            authHeaders = { ...authHeaders, ...headers };
          }
        },
      },
    }
  );

  const { error } = await supabase.auth.verifyOtp({
    type: rawType,
    token_hash: tokenHash,
  });

  if (error) {
    console.warn("[AUTH VERIFY LINK FAILED]", {
      type: rawType,
      code: error.code,
      status: error.status,
    });

    const message =
      rawType === "recovery"
        ? "El enlace de recuperación ha caducado, ya ha sido utilizado o fue sustituido por uno más reciente. Solicita uno nuevo y abre siempre el último correo recibido."
        : "El enlace de confirmación ha caducado o ya ha sido utilizado. Puedes iniciar sesión o solicitar un nuevo registro.";

    return NextResponse.json(
      { ok: false, error: message, code: error.code ?? null },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const response = NextResponse.json(
    { ok: true, redirectTo: nextPath },
    { headers: { ...NO_STORE_HEADERS, ...authHeaders } }
  );

  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });

  return response;
}
