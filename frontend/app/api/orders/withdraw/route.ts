import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendWithdrawalConfirmationEmails } from "@/lib/email";
import { isOrderWithinAutoWithdrawalWindow } from "@/config/shipping";
import { formatProductName } from "@/types/product";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para desistir de tu pedido." },
      { status: 401 }
    );
  }

  let body: {
    orderId?: string;
    fullName?: string;
    reason?: string;
    sealedConfirmed?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de solicitud inválido." }, { status: 400 });
  }

  const { orderId, fullName, reason, sealedConfirmed } = body;

  if (!orderId || typeof orderId !== "string") {
    return NextResponse.json(
      { error: "Selecciona el pedido del que deseas desistir." },
      { status: 400 }
    );
  }

  if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
    return NextResponse.json(
      { error: "Introduce tu nombre y apellidos completos." },
      { status: 400 }
    );
  }

  if (!sealedConfirmed) {
    return NextResponse.json(
      {
        error:
          "Debes confirmar que el pedido no ha sido entregado o que los productos permanecen precintados y sin abrir (art. 103.e TRLGDCU).",
      },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: order, error: orderError } = await admin
    .from("orders")
    .select(
      "id, user_id, status, total_cents, currency, created_at, stripe_payment_intent_id, customer_email, shipping_address"
    )
    .eq("id", orderId)
    .single();

  if (orderError || !order || order.user_id !== user.id) {
    return NextResponse.json(
      { error: "No hemos encontrado ningún pedido tuyo con esa referencia." },
      { status: 404 }
    );
  }

  if (order.status === "refunded") {
    return NextResponse.json(
      { error: "Este pedido ya ha sido cancelado y reembolsado." },
      { status: 409 }
    );
  }

  if (order.status !== "paid") {
    return NextResponse.json(
      {
        error:
          "Solo se puede desistir automáticamente de pedidos en estado pagado.",
      },
      { status: 400 }
    );
  }

  if (!isOrderWithinAutoWithdrawalWindow(order.created_at)) {
    return NextResponse.json(
      {
        error:
          "Este pedido supera el plazo de cancelación automática online. Si lo recibiste hace menos de 14 días naturales, escríbenos a info@essluxam.com indicando tu número de pedido y fecha de entrega.",
      },
      { status: 400 }
    );
  }

  if (order.total_cents > 0 && !order.stripe_payment_intent_id) {
    return NextResponse.json(
      {
        error:
          "No consta la referencia del cobro en Stripe para este pedido. Contacta con info@essluxam.com para tramitar tu reembolso manualmente.",
      },
      { status: 400 }
    );
  }

  // Transición atómica 'paid' -> 'refunding' para impedir doble reembolso ante pulsaciones simultáneas.
  const { data: claimedOrder } = await admin
    .from("orders")
    .update({ status: "refunding" })
    .eq("id", order.id)
    .eq("user_id", user.id)
    .eq("status", "paid")
    .select("id")
    .maybeSingle();

  if (!claimedOrder) {
    return NextResponse.json(
      { error: "El pedido ya está siendo procesado o ha cambiado de estado." },
      { status: 409 }
    );
  }

  let refundId: string | null = null;
  if (order.total_cents > 0 && order.stripe_payment_intent_id) {
    try {
      const refund = await stripe.refunds.create(
        {
          payment_intent: order.stripe_payment_intent_id,
          reason: "requested_by_customer",
          metadata: {
            order_id: order.id,
            statutory_right: "TRLGDCU_14_DIAS",
          },
        },
        { idempotencyKey: `withdraw-${order.id}` }
      );
      refundId = refund.id;
    } catch (stripeErr) {
      await admin
        .from("orders")
        .update({ status: "paid" })
        .eq("id", order.id)
        .eq("status", "refunding");

      console.error("[STRIPE REFUND ERROR]", stripeErr);
      return NextResponse.json(
        {
          error:
            "No se pudo completar el reembolso automático con la pasarela Stripe. Inténtalo de nuevo o escríbenos a info@essluxam.com.",
        },
        { status: 502 }
      );
    }
  }

  const requestedAt = new Date().toISOString();
  const existingShipping =
    order.shipping_address && typeof order.shipping_address === "object"
      ? (order.shipping_address as Record<string, unknown>)
      : {};

  await admin
    .from("orders")
    .update({
      status: "refunded",
      shipping_address: {
        ...existingShipping,
        withdrawal: {
          requestedAt,
          customerName: fullName.trim(),
          reason: reason?.trim() || null,
          refundId,
          refundedCents: order.total_cents,
          sealedConfirmed: true,
        },
      },
    })
    .eq("id", order.id);

  const { data: orderItems } = await admin
    .from("order_items")
    .select("product_id, product_name, unit_price_cents, quantity")
    .eq("order_id", order.id);

  // Reponemos el stock de los artículos devueltos / cancelados sin depender de una función SQL adicional.
  for (const item of orderItems ?? []) {
    if (!item.product_id) continue;
    const { data: prod } = await admin
      .from("products")
      .select("stock")
      .eq("id", item.product_id)
      .maybeSingle();

    if (prod && typeof prod.stock === "number") {
      await admin
        .from("products")
        .update({ stock: prod.stock + item.quantity })
        .eq("id", item.product_id);
    }
  }

  const siteUrl =
    request.headers.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.essluxam.com";

  let emailSent = false;
  try {
    const emailRes = await sendWithdrawalConfirmationEmails({
      orderId: order.id,
      requestedAt,
      customerName: fullName.trim(),
      customerEmail: order.customer_email ?? user.email ?? null,
      refundId,
      refundedCents: order.total_cents,
      currency: order.currency,
      reason: reason?.trim() || null,
      items: (orderItems ?? []).map((item) => ({
        productName: item.product_id
          ? formatProductName(item.product_name)
          : item.product_name,
        unitPriceCents: item.unit_price_cents,
        quantity: item.quantity,
        isShipping: !item.product_id,
      })),
      siteUrl,
    });
    emailSent = emailRes.customerSent;
  } catch (emailErr) {
    console.error("[WITHDRAWAL EMAIL ERROR]", emailErr);
  }

  return NextResponse.json({
    ok: true,
    orderId: order.id,
    refundId,
    refundedCents: order.total_cents,
    currency: order.currency,
    requestedAt,
    emailSent,
  });
}
