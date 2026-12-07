import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendOrderConfirmationEmails } from "@/lib/email";
import { isFreeShippingPostalCode, normalizePostalCode } from "@/config/shipping";
import { formatProductName } from "@/types/product";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json(
      { error: `Firma de webhook inválida: ${(err as Error).message}` },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const admin = createAdminClient();

    const { data: order } = await admin
      .from("orders")
      .select(
        "id, user_id, status, discount_code, subtotal_cents, discount_cents, total_cents, currency, created_at, customer_email"
      )
      .eq("stripe_checkout_session_id", session.id)
      .single();

    if (order && order.status !== "paid") {
      // En las compras sin cuenta el pedido se crea sin email, así que lo
      // tomamos de Stripe (que siempre lo pide al pagar). Sin esto no habría
      // forma de avisar al cliente del estado de su pedido.
      const customerEmail =
        session.customer_details?.email ??
        session.customer_email ??
        order.customer_email ??
        null;
      const shippingDetails = session.collected_information?.shipping_details ?? null;

      await admin
        .from("orders")
        .update({
          status: "paid",
          stripe_payment_intent_id:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id,
          shipping_address: shippingDetails,
          ...(customerEmail ? { customer_email: customerEmail } : {}),
        })
        .eq("id", order.id);

      const { data: orderItems } = await admin
        .from("order_items")
        .select("product_id, product_name, unit_price_cents, quantity")
        .eq("order_id", order.id);

      for (const item of orderItems ?? []) {
        if (!item.product_id) continue;
        await admin.rpc("decrement_product_stock", {
          p_product_id: item.product_id,
          p_quantity: item.quantity,
        });
      }

      if (order.discount_code) {
        await admin
          .from("discount_codes")
          .update({ is_used: true })
          .eq("code", order.discount_code);
      }

      const shippingCents = Math.max(
        0,
        order.total_cents - (order.subtotal_cents - order.discount_cents)
      );
      const stripePostalCode = shippingDetails?.address?.postal_code
        ? normalizePostalCode(shippingDetails.address.postal_code)
        : null;
      const expectedPostalCode = session.metadata?.expected_postal_code ?? null;
      const postalMismatchWarning =
        shippingCents === 0 &&
        stripePostalCode &&
        !isFreeShippingPostalCode(stripePostalCode)
          ? `Se validó inicialmente envío gratuito (CP ${expectedPostalCode || "local"}), pero la dirección introducida en Stripe (${stripePostalCode}) está fuera de Santander y su radio de 20 km (envío estándar: 10,00 €).`
          : null;

      const siteUrl =
        session.metadata?.site_url ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "https://www.essluxam.com";

      let customerNifCif: string | null = null;
      if (order.user_id) {
        const { data: customerProfile } = await admin
          .from("profiles")
          .select("nif_cif")
          .eq("id", order.user_id)
          .maybeSingle();
        customerNifCif = customerProfile?.nif_cif ?? null;
      }

      try {
        await sendOrderConfirmationEmails({
          orderId: order.id,
          createdAt: order.created_at,
          customerEmail,
          customerName:
            shippingDetails?.name ?? session.customer_details?.name ?? null,
          customerNifCif,
          subtotalCents: order.subtotal_cents,
          discountCents: order.discount_cents,
          discountCode: order.discount_code,
          shippingCents,
          totalCents: order.total_cents,
          currency: order.currency,
          items: (orderItems ?? []).map((item) => ({
            productName: item.product_id
              ? formatProductName(item.product_name)
              : item.product_name,
            unitPriceCents: item.unit_price_cents,
            quantity: item.quantity,
            isShipping: !item.product_id,
          })),
          shippingAddress: shippingDetails
            ? {
                name: shippingDetails.name,
                line1: shippingDetails.address?.line1,
                line2: shippingDetails.address?.line2,
                postalCode: shippingDetails.address?.postal_code,
                city: shippingDetails.address?.city,
                state: shippingDetails.address?.state,
                country: shippingDetails.address?.country,
              }
            : null,
          postalMismatchWarning,
          siteUrl,
        });
      } catch (emailErr) {
        // El pedido ya quedó confirmado en BD; no devolvemos 500 a Stripe para evitar reintentos en bucle.
        console.error("[STRIPE WEBHOOK EMAIL ERROR]", emailErr);
      }
    }
  }

  return NextResponse.json({ received: true });
}
