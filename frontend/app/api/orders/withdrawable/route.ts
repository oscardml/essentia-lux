import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para consultar tus pedidos." },
      { status: 401 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      "id, status, subtotal_cents, discount_cents, total_cents, discount_code, currency, created_at, order_items(product_id, product_name, unit_price_cents, quantity)"
    )
    .eq("user_id", user.id)
    .in("status", ["paid", "refunded"])
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "No se pudieron cargar tus pedidos." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    user: {
      email: user.email ?? "",
      fullName: profile?.full_name ?? "",
    },
    orders: orders ?? [],
  });
}
