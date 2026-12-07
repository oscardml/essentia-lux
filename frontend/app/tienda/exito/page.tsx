"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice, formatProductName } from "@/types/product";

interface OrderSummary {
  order: {
    id: string;
    status: string;
    subtotal_cents?: number;
    discount_cents?: number;
    total_cents: number;
    discount_code?: string | null;
    currency: string;
  };
  items: {
    product_id: string | null;
    product_name: string;
    unit_price_cents: number;
    quantity: number;
  }[];
}

export default function PagoExitoPage() {
  return (
    <Suspense>
      <PagoExitoContent />
    </Suspense>
  );
}

function PagoExitoContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();
  const [data, setData] = useState<OrderSummary | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!sessionId) return;

    let attempts = 0;
    const poll = async () => {
      attempts += 1;
      const res = await fetch(`/api/orders/by-session?session_id=${sessionId}`);
      if (!res.ok) {
        if (attempts < 5) setTimeout(poll, 1500);
        else setError(true);
        return;
      }
      const json: OrderSummary = await res.json();
      if (json.order.status !== "paid" && attempts < 5) {
        setTimeout(poll, 1500);
        return;
      }
      setData(json);
    };

    poll();
  }, [sessionId]);

  return (
    <div className="max-w-md mx-auto text-center py-12 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">¡Gracias por tu compra!</h1>

      {!data && !error && (
        <p className="text-gray-500">Confirmando tu pago...</p>
      )}

      {error && (
        <p className="text-gray-500">
          Tu pago se ha procesado. Puedes ver el estado del pedido en tu
          cuenta en unos minutos.
        </p>
      )}

      {data && (
        <section className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 text-left space-y-3">
          {data.items.map((item, idx) => (
            <div key={idx} className="flex justify-between gap-3 text-sm text-gray-700">
              <span>
                {item.quantity} ×{" "}
                {item.product_id
                  ? formatProductName(item.product_name)
                  : item.product_name}
              </span>
              <span className="whitespace-nowrap">
                {formatPrice(item.unit_price_cents * item.quantity, data.order.currency)}
              </span>
            </div>
          ))}
          {typeof data.order.discount_cents === "number" &&
            data.order.discount_cents > 0 && (
              <div className="flex justify-between text-sm font-medium text-primary">
                <span>
                  Descuento{" "}
                  {data.order.discount_code ? `(${data.order.discount_code})` : ""}
                </span>
                <span>
                  −{formatPrice(data.order.discount_cents, data.order.currency)}
                </span>
              </div>
            )}
          <div className="flex justify-between font-bold text-gray-900 pt-3 border-t border-gray-100">
            <span>Total (IVA incluido)</span>
            <span>{formatPrice(data.order.total_cents, data.order.currency)}</span>
          </div>
          <p className="text-xs text-gray-500 pt-2 border-t border-gray-100 leading-relaxed">
            Hemos remitido a tu correo electrónico la confirmación automática del pedido. Expedición en 24–48 horas hábiles con seguimiento y notificación de entrega.
          </p>
        </section>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/mi-cuenta"
          className="inline-block bg-gradient-to-r from-[#6A806C] to-[#AF7E44] text-white py-3 px-8 rounded-xl font-semibold"
        >
          Ver mis pedidos
        </Link>
        {data?.order?.id && (
          <Link
            href={`/desistimiento?orderId=${encodeURIComponent(data.order.id)}`}
            className="inline-block border border-gray-300 bg-white text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-50"
          >
            Desistir del pedido
          </Link>
        )}
      </div>
    </div>
  );
}
