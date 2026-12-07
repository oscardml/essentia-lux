import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Falta session_id." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para consultar el pedido." },
      { status: 401 }
    );
  }

  // Consultamos con el cliente autenticado (protegido por RLS auth.uid() = user_id)
  // más filtro explícito por user_id para impedir consultar pedidos ajenos por session_id.
  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, status, subtotal_cents, discount_cents, total_cents, discount_code, currency, created_at"
    )
    .eq("stripe_checkout_session_id", sessionId)
    .eq("user_id", user.id)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  }

  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, product_name, unit_price_cents, quantity")
    .eq("order_id", order.id);

  return NextResponse.json({ order, items: items ?? [] });
}
