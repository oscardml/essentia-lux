import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendAccountDeletionConfirmationEmail } from "@/lib/email";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para eliminar tu cuenta." },
      { status: 401 }
    );
  }

  const admin = createAdminClient();

  const { data: pendingOrders } = await admin
    .from("orders")
    .select("id")
    .eq("user_id", user.id)
    .in("status", ["pending", "refunding"])
    .limit(1);

  if (pendingOrders && pendingOrders.length > 0) {
    return NextResponse.json(
      {
        error:
          "Tienes un pago o reembolso en curso. Espera unos minutos o contacta con info@essluxam.com antes de cerrar la cuenta.",
      },
      { status: 409 }
    );
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  // Desvinculamos user_id en pedidos previos (conservando únicamente registro contable bloqueado
  // por obligación legal tributaria, art. 17.3.b RGPD) para evitar errores de clave foránea al borrar auth.users.
  await admin
    .from("orders")
    .update({ user_id: null })
    .eq("user_id", user.id);

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("[ACCOUNT DELETE ERROR]", deleteError);
    return NextResponse.json(
      { error: "No se pudo eliminar la cuenta. Escríbenos a info@essluxam.com." },
      { status: 500 }
    );
  }

  if (user.email) {
    try {
      await sendAccountDeletionConfirmationEmail({
        email: user.email,
        fullName: profile?.full_name ?? null,
      });
    } catch (err) {
      console.error("[ACCOUNT DELETE EMAIL ERROR]", err);
    }
  }

  await supabase.auth.signOut();

  return NextResponse.json({ ok: true });
}
