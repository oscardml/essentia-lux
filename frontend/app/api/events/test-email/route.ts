import { NextResponse } from "next/server";
import { verifyEmailConfiguration } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET() {
  // Endpoint solo para diagnóstico local; en producción no debe exponer estado SMTP ni el remitente.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const result = await verifyEmailConfiguration();
  
  return NextResponse.json({
    status: result.connected ? "ok" : "warning",
    smtpConfigured: result.configured,
    smtpConnected: result.connected,
    details: result.message,
    timestamp: new Date().toISOString(),
  });
}
