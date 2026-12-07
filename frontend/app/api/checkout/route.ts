import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  calculateShippingDetails,
  isValidSpanishPostalCode,
} from "@/config/shipping";

interface CheckoutItem {
  productId: string;
  quantity: number;
}

export async function POST(request: Request) {
  const { items, discountCode, postalCode } = (await request.json()) as {
    items: CheckoutItem[];
    discountCode?: string;
    postalCode?: string;
  };

  if (!items || items.length === 0) {
    return NextResponse.json({ error: "El carrito está vacío." }, { status: 400 });
  }

  if (!postalCode || !isValidSpanishPostalCode(postalCode)) {
    return NextResponse.json(
      {
        error:
          "Introduce un código postal español válido (5 dígitos) para calcular los gastos de envío.",
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // La interfaz ya pide iniciar sesión antes de comprar, pero eso solo es una
  // barrera visual: sin esta comprobación cualquiera podría llamar a este
  // endpoint directamente y generar pedidos anónimos.
  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para completar la compra." },
      { status: 401 }
    );
  }

  const admin = createAdminClient();

  // Revalidar precios y disponibilidad en el servidor: nunca confiar en el cliente.
  const productIds = items.map((i) => i.productId);
  const { data: products, error: productsError } = await admin
    .from("products")
    .select("id, name, price_cents, currency, active")
    .in("id", productIds);

  if (productsError || !products || products.length !== productIds.length) {
    return NextResponse.json({ error: "Alguno de los productos ya no existe." }, { status: 400 });
  }

  // El descuento ya no es automático: hay que introducir un código válido.
  // Se revalida aquí porque el porcentaje que llegue del navegador no es
  // de fiar (cualquiera podría enviar un 90%).
  let discountPercent = 0;
  let appliedCode: string | null = null;

  if (discountCode) {
    const { data: discountRow, error: discountError } = await admin
      .from("discount_codes")
      .select("code, percent, is_used")
      .eq("code", discountCode.trim().toUpperCase())
      .single();

    if (discountError || !discountRow || discountRow.is_used) {
      return NextResponse.json(
        { error: "El código de descuento no es válido o ya ha sido usado." },
        { status: 400 }
      );
    }

    discountPercent = discountRow.percent;
    appliedCode = discountRow.code;
  }

  const lineItems: {
    productId: string;
    name: string;
    unitPriceCents: number;
    quantity: number;
    currency: string;
  }[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || !product.active) {
      return NextResponse.json({ error: "Alguno de los productos ya no está disponible." }, { status: 400 });
    }
    // Permitimos la compra de productos activos aunque su stock en Supabase sea 0,
    // validando únicamente que la cantidad solicitada sea un entero razonable.
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return NextResponse.json(
        { error: `Cantidad no válida para "${product.name}".` },
        { status: 400 }
      );
    }
    lineItems.push({
      productId: product.id,
      name: product.name,
      unitPriceCents: product.price_cents,
      quantity: item.quantity,
      currency: product.currency,
    });
  }

  const currency = lineItems[0].currency;
  const subtotalCents = lineItems.reduce(
    (sum, i) => sum + i.unitPriceCents * i.quantity,
    0
  );
  const discountCents = Math.round((subtotalCents * discountPercent) / 100);
  // Los gastos de envío se calculan exclusivamente en el servidor según el CP validado.
  const shipping = calculateShippingDetails(postalCode);
  const shippingLineLabel = shipping.isFreeLocal
    ? `Envío gratuito · Santander y entorno ≤ 20 km (CP ${shipping.postalCode})`
    : `Gastos de envío · Resto de España (CP ${shipping.postalCode})`;
  const totalCents = subtotalCents - discountCents + shipping.shippingCents;

  // Crear el pedido en estado "pending" antes de redirigir a Stripe.
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: user?.id ?? null,
      status: "pending",
      subtotal_cents: subtotalCents,
      discount_cents: discountCents,
      total_cents: totalCents,
      currency,
      customer_email: user?.email ?? null,
      discount_code: appliedCode,
    })
    .select()
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "No se pudo crear el pedido." }, { status: 500 });
  }

  await admin.from("order_items").insert([
    ...lineItems.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      product_name: i.name,
      unit_price_cents: i.unitPriceCents,
      quantity: i.quantity,
    })),
    {
      order_id: order.id,
      product_id: null,
      product_name: shippingLineLabel,
      unit_price_cents: shipping.shippingCents,
      quantity: 1,
    },
  ]);

  // El dominio se deduce de la propia petición para que las URLs de vuelta
  // de Stripe apunten siempre al sitio real (evita mandar al cliente a
  // localhost si NEXT_PUBLIC_SITE_URL se quedó mal configurada en Vercel).
  const siteUrl =
    request.headers.get("origin") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined) ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  const stripeLineItems = lineItems.map((i) => ({
    price_data: {
      currency: i.currency,
      product_data: { name: i.name },
      unit_amount: i.unitPriceCents,
    },
    quantity: i.quantity,
  }));

  // El descuento se aplica como un cupón de importe fijo sobre el total.
  const discounts = discountCents > 0
    ? [
        {
          coupon: (
            await stripe.coupons.create({
              amount_off: discountCents,
              currency,
              duration: "once",
              name: `${appliedCode} (-${discountPercent}%)`,
            })
          ).id,
        },
      ]
    : undefined;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: stripeLineItems,
    discounts,
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: {
            amount: shipping.shippingCents,
            currency,
          },
          display_name: shipping.isFreeLocal
            ? "Envío gratuito (Santander y entorno ≤ 20 km · 24-48 h hábiles)"
            : "Envío estándar España (despacho 24-48 h hábiles + seguimiento)",
          delivery_estimate: shipping.isFreeLocal
            ? {
                minimum: { unit: "business_day", value: 1 },
                maximum: { unit: "business_day", value: 2 },
              }
            : undefined,
        },
      },
    ],
    customer_email: user?.email,
    success_url: `${siteUrl}/tienda/exito?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/tienda/cancelado`,
    shipping_address_collection: { allowed_countries: ["ES"] },
    metadata: {
      order_id: order.id,
      expected_postal_code: shipping.postalCode,
      shipping_zone: shipping.isFreeLocal ? "local_free" : "spain_standard",
      site_url: siteUrl,
    },
  });

  await admin
    .from("orders")
    .update({ stripe_checkout_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.json({ url: session.url });
}
