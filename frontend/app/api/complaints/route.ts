import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { sendComplaintReceiptEmails } from "@/lib/email";

export async function POST(request: Request) {
  let body: {
    fullName?: string;
    nifDni?: string;
    email?: string;
    phone?: string;
    orderRef?: string;
    incidentDate?: string;
    description?: string;
    requestedResolution?: string;
    acceptedPrivacy?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const fullName = body.fullName?.trim() ?? "";
  const nifDni = body.nifDni?.trim().toUpperCase() ?? "";
  const email = body.email?.trim() ?? "";
  const phone = body.phone?.trim() ?? "";
  const orderRef = body.orderRef?.trim() ?? "";
  const incidentDate = body.incidentDate?.trim() ?? "";
  const description = body.description?.trim() ?? "";
  const requestedResolution = body.requestedResolution?.trim() ?? "";

  if (fullName.length < 3) {
    return NextResponse.json(
      { error: "Introduce tu nombre y apellidos completos." },
      { status: 400 }
    );
  }
  if (nifDni.length < 5) {
    return NextResponse.json(
      { error: "Introduce un NIF, NIE o documento identificativo válido." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Introduce un correo electrónico válido para recibir el acuse de recibo." },
      { status: 400 }
    );
  }
  if (phone.replace(/\D/g, "").length < 9) {
    return NextResponse.json(
      { error: "Introduce un teléfono de contacto válido." },
      { status: 400 }
    );
  }
  if (!incidentDate) {
    return NextResponse.json(
      { error: "Indica la fecha de la compra o de los hechos." },
      { status: 400 }
    );
  }
  if (description.length < 10) {
    return NextResponse.json(
      { error: "Describe brevemente los hechos de tu reclamación." },
      { status: 400 }
    );
  }
  if (requestedResolution.length < 5) {
    return NextResponse.json(
      { error: "Indica la solución o pretensión solicitada." },
      { status: 400 }
    );
  }
  if (!body.acceptedPrivacy) {
    return NextResponse.json(
      { error: "Debes aceptar la Política de Privacidad para enviar la reclamación." },
      { status: 400 }
    );
  }

  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  const referenceCode = `REC-${datePart}-${suffix}`;
  const submittedAt = now.toISOString();

  const siteUrl =
    request.headers.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.essluxam.com";

  const { customerSent, clinicSent } = await sendComplaintReceiptEmails({
    referenceCode,
    submittedAt,
    fullName,
    nifDni,
    email,
    phone,
    orderRef: orderRef || null,
    incidentDate,
    description,
    requestedResolution,
    siteUrl,
  });

  return NextResponse.json({
    ok: true,
    referenceCode,
    submittedAt,
    customerSent,
    clinicSent,
  });
}
