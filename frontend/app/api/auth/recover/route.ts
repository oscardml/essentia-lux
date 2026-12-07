import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTrustedAuthSiteUrl } from "@/lib/auth-url";
import { buildAuthConfirmPath } from "@/lib/auth-redirect";
import { sendPasswordRecoveryEmail } from "@/lib/email";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { email?: unknown };
  try {
    body = (await request.json()) as { email?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Solicitud no válida." },
      { status: 400 }
    );
  }

  const cleanEmail =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return NextResponse.json(
      { error: "Introduce un correo electrónico válido." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({
    type: "recovery",
    email: cleanEmail,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    // Si el correo no existe, devolvemos 200 igualmente para no permitir enumerar cuentas.
    if (
      error.status === 404 ||
      error.code === "user_not_found" ||
      msg.includes("not found") ||
      msg.includes("unable to find")
    ) {
      return NextResponse.json({ ok: true });
    }

    if (error.status === 429 || msg.includes("rate limit")) {
      return NextResponse.json(
        {
          error:
            "Has realizado varias solicitudes seguidas. Espera unos minutos antes de volver a intentarlo.",
        },
        { status: 429 }
      );
    }

    console.error("[AUTH RECOVER LINK ERROR]", error.code, error.message);
    return NextResponse.json(
      {
        error:
          "No se pudo generar el enlace de recuperación. Inténtalo de nuevo en unos instantes.",
      },
      { status: 500 }
    );
  }

  const hashedToken = data?.properties?.hashed_token;
  if (!hashedToken) {
    console.error("[AUTH RECOVER LINK ERROR] Missing hashed_token");
    return NextResponse.json(
      {
        error:
          "No se pudo generar el enlace de recuperación. Inténtalo de nuevo en unos instantes.",
      },
      { status: 500 }
    );
  }

  const siteUrl = getTrustedAuthSiteUrl(request);
  const resetUrl = `${siteUrl}${buildAuthConfirmPath({
    tokenHash: hashedToken,
    type: "recovery",
    next: "/restablecer-contrasena",
  })}`;

  const emailResult = await sendPasswordRecoveryEmail({
    email: cleanEmail,
    resetUrl,
  });

  if (!emailResult.sent) {
    return NextResponse.json(
      {
        error:
          "No se pudo enviar el correo de recuperación en este momento. Inténtalo de nuevo más tarde o contacta con info@essluxam.com.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
