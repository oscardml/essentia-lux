import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTrustedAuthSiteUrl } from "@/lib/auth-url";
import { buildAuthConfirmPath } from "@/lib/auth-redirect";
import { sendSignupConfirmationEmail } from "@/lib/email";
import { validateOptionalNifCif } from "@/lib/tax-id";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: {
    fullName?: unknown;
    nifCif?: unknown;
    email?: unknown;
    password?: unknown;
    acceptedPrivacy?: unknown;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Solicitud no válida." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const cleanEmail =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const acceptedPrivacy = body.acceptedPrivacy === true;

  if (!acceptedPrivacy) {
    return NextResponse.json(
      {
        error:
          "Debes leer y aceptar la Política de Privacidad para crear tu cuenta.",
      },
      { status: 400 }
    );
  }

  if (fullName.length < 2) {
    return NextResponse.json(
      { error: "Introduce tu nombre completo." },
      { status: 400 }
    );
  }

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return NextResponse.json(
      { error: "Introduce un correo electrónico válido." },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: "La contraseña debe tener al menos 6 caracteres." },
      { status: 400 }
    );
  }

  const nifValidation = validateOptionalNifCif(
    typeof body.nifCif === "string" ? body.nifCif : ""
  );
  if (!nifValidation.valid) {
    return NextResponse.json(
      { error: nifValidation.error ?? "NIF o CIF no válido." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({
    type: "signup",
    email: cleanEmail,
    password,
    options: {
      data: {
        full_name: fullName,
        ...(nifValidation.normalized ? { nif_cif: nifValidation.normalized } : {}),
      },
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (
      error.code === "email_exists" ||
      error.status === 422 ||
      msg.includes("already registered") ||
      msg.includes("already exists")
    ) {
      return NextResponse.json(
        {
          error:
            "Ya existe una cuenta con ese correo. Si no recuerdas la contraseña o no llegaste a confirmarla, puedes recuperar el acceso desde «¿Has olvidado tu contraseña?».",
        },
        { status: 409 }
      );
    }

    console.error("[AUTH SIGNUP LINK ERROR]", error.code, error.message);
    return NextResponse.json(
      { error: "No se pudo completar el registro. Inténtalo de nuevo." },
      { status: 400 }
    );
  }

  const hashedToken = data?.properties?.hashed_token;
  if (!hashedToken) {
    console.error("[AUTH SIGNUP LINK ERROR] Missing hashed_token");
    return NextResponse.json(
      { error: "No se pudo completar el registro. Inténtalo de nuevo." },
      { status: 500 }
    );
  }

  const siteUrl = getTrustedAuthSiteUrl(request);
  const confirmUrl = `${siteUrl}${buildAuthConfirmPath({
    tokenHash: hashedToken,
    type: "signup",
    next: "/mi-cuenta",
  })}`;

  const emailResult = await sendSignupConfirmationEmail({
    email: cleanEmail,
    fullName,
    confirmUrl,
  });

  if (!emailResult.sent) {
    // Si falló el envío del correo de activación, revertimos el usuario recién creado sin confirmar
    // para que el cliente pueda reintentar sin quedar bloqueado por "correo ya registrado".
    if (data.user?.id && !data.user.email_confirmed_at) {
      await admin.auth.admin.deleteUser(data.user.id);
    }

    return NextResponse.json(
      {
        error:
          "No se pudo enviar el correo de confirmación en este momento. Inténtalo de nuevo en unos minutos o escribe a info@essluxam.com.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
