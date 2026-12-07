"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaTag } from "react-icons/fa";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { validateDiscountCode } from "@/app/actions/discounts";
import { formatPrice, formatProductName } from "@/types/product";
import {
  calculateShippingDetails,
  FREE_SHIPPING_MUNICIPALITIES,
} from "@/config/shipping";

export default function CarritoPage() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, totalCents } = useCart();
  const { user, loaded } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [appliedCode, setAppliedCode] = useState<{
    code: string;
    percent: number;
  } | null>(null);
  const [postalCode, setPostalCode] = useState("");
  const [showLocalZones, setShowLocalZones] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // El importe final lo vuelve a calcular el servidor; esto es solo la
  // previsualización para que el cliente vea lo que va a pagar antes del botón final.
  const discountCents = appliedCode
    ? Math.round((totalCents * appliedCode.percent) / 100)
    : 0;
  const shipping = calculateShippingDetails(postalCode);
  const finalCents = totalCents - discountCents + shipping.shippingCents;

  const handleApplyCode = async () => {
    setCodeError(null);
    if (!codeInput.trim()) return;

    const discount = await validateDiscountCode(codeInput);

    if (!discount) {
      setCodeError("Ese código no es válido o ya ha sido usado.");
      return;
    }

    setAppliedCode({ code: discount.code, percent: discount.percent });
    setCodeInput("");
  };

  const handleCheckout = async () => {
    if (!user) {
      router.push("/login?redirectTo=/carrito");
      return;
    }

    if (!shipping.valid) {
      setError(
        "Introduce un código postal español válido (5 dígitos) para calcular los gastos de envío."
      );
      return;
    }

    if (!acceptedTerms) {
      setError(
        "Debes leer y aceptar las Condiciones Generales de Contratación y la Política de Privacidad antes de continuar."
      );
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          discountCode: appliedCode?.code,
          postalCode: shipping.postalCode,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        setError(data.error || "No se pudo iniciar el pago. Inténtalo de nuevo.");
        setLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("No se pudo conectar con el servidor de pago.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Tu carrito</h1>
        <p className="text-gray-500 mb-6">Todavía no has añadido productos.</p>
        <Link
          href="/tienda"
          className="inline-block bg-gradient-to-r from-[#6A806C] to-[#AF7E44] text-white py-3 px-8 rounded-xl font-semibold"
        >
          Ir a la tienda
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Tu carrito</h1>

      <section className="bg-white rounded-2xl shadow-xl border border-gray-100 divide-y divide-gray-100">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 p-5">
            <div className="relative w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
              {item.image_url && (
                <Image
                  src={item.image_url}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">
                {formatProductName(item.name)}
              </p>
              <p className="text-secondary text-sm font-medium">
                {formatPrice(item.price_cents, item.currency)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                className="w-8 h-8 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
                aria-label="Restar unidad"
              >
                −
              </button>
              <span className="w-6 text-center font-medium">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                className="w-8 h-8 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
                aria-label="Sumar unidad"
              >
                +
              </button>
            </div>

            <button
              onClick={() => removeItem(item.productId)}
              className="text-gray-400 hover:text-red-500 text-sm font-medium ml-2"
            >
              Quitar
            </button>
          </div>
        ))}
      </section>

      <section className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 space-y-4">
        {/* Código de descuento */}
        <div className="space-y-2">
          <label
            htmlFor="codigo"
            className="block text-sm font-semibold text-gray-700"
          >
            ¿Tienes un código de descuento?
          </label>

          {appliedCode ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-primary/30 bg-primary/5 px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <FaTag className="text-primary flex-shrink-0" />
                <span className="font-semibold text-primary truncate">
                  {appliedCode.code}
                </span>
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  −{appliedCode.percent}%
                </span>
              </div>
              <button
                onClick={() => setAppliedCode(null)}
                className="text-sm font-medium text-gray-400 hover:text-red-500 transition-colors"
              >
                Quitar
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                id="codigo"
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  setCodeError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyCode()}
                placeholder="Introduce tu código"
                className="flex-1 min-w-0 p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black uppercase placeholder:normal-case focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
              />
              <button
                onClick={handleApplyCode}
                disabled={!codeInput.trim()}
                className="px-5 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
              >
                Aplicar
              </button>
            </div>
          )}

          {codeError && (
            <p className="text-red-600 text-sm font-medium">{codeError}</p>
          )}
        </div>

        {/* Código postal para calcular gastos y plazos de envío */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="codigo-postal-envio"
              className="block text-sm font-semibold text-gray-700"
            >
              Código postal de entrega (para calcular envío) *
            </label>
            <button
              type="button"
              onClick={() => setShowLocalZones((prev) => !prev)}
              className="text-xs font-semibold text-primary underline underline-offset-2 cursor-pointer"
            >
              {showLocalZones
                ? "Ocultar municipios gratuitos"
                : "Ver zona gratuita (~20 km)"}
            </button>
          </div>
          <input
            id="codigo-postal-envio"
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={postalCode}
            onChange={(e) => {
              setPostalCode(e.target.value.replace(/\D/g, "").slice(0, 5));
              setError(null);
            }}
            placeholder="Ej. 39002 (Santander) o tu CP en España"
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
          />
          <p className="text-xs text-gray-600 leading-relaxed">
            {shipping.deliveryNotice}
          </p>

          {showLocalZones && (
            <div className="rounded-xl border border-[#6A806C]/30 bg-[#6A806C]/5 p-3 text-xs text-gray-700 space-y-1">
              <p className="font-semibold text-[#4E6450]">
                Municipios con envío gratuito (0 € · radio ~20 km alrededor de Santander):
              </p>
              <ul className="space-y-1">
                {FREE_SHIPPING_MUNICIPALITIES.map((m) => (
                  <li key={m.name}>
                    <strong>{m.name}</strong> ({m.localities}) — CP:{" "}
                    {m.postalCodes.join(", ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Desglose */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Subtotal productos (IVA incluido)</span>
            <span>{formatPrice(totalCents, "eur")}</span>
          </div>

          {appliedCode && (
            <div className="flex items-center justify-between text-sm font-medium text-primary">
              <span>Descuento ({appliedCode.code})</span>
              <span>−{formatPrice(discountCents, "eur")}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Gastos de envío</span>
            <span>
              {!shipping.valid
                ? "Introduce tu CP"
                : shipping.shippingCents === 0
                ? "Gratis (0,00 €)"
                : formatPrice(shipping.shippingCents, "eur")}
            </span>
          </div>

          <div className="flex items-center justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-100">
            <span>Total (IVA incluido)</span>
            <span>{formatPrice(finalCents, "eur")}</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            Precios en euros con IVA incluido. Despacho en las primeras 24–48 horas hábiles desde la solicitud con seguimiento y notificación de entrega. El envío gratuito aplica exclusivamente si la dirección de entrega en Stripe coincide con Santander o pueblos cercanos (~20 km).
          </p>
        </div>

        {/* Aceptación expresa de Condiciones Generales de Contratación y primera capa RGPD */}
        <div className="rounded-xl border border-[#C59D5F]/30 bg-[#FAF6EF]/70 p-3.5 space-y-2">
          <label
            htmlFor="acepta-condiciones-venta"
            className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 cursor-pointer select-none"
          >
            <input
              id="acepta-condiciones-venta"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (e.target.checked) setError(null);
              }}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary shrink-0"
            />
            <span className="leading-relaxed">
              He leído y acepto las{" "}
              <Link
                href="/condiciones-venta"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline underline-offset-2"
              >
                Condiciones Generales de Contratación
              </Link>{" "}
              (incluyendo plazos de entrega, gastos de envío, garantía legal de 3 años y derecho de desistimiento de 14 días naturales con sus excepciones por higiene) y la{" "}
              <Link
                href="/politica-privacidad"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline underline-offset-2"
              >
                Política de Privacidad
              </Link>
              .
            </span>
          </label>
          <p className="text-[11px] text-gray-500 leading-relaxed pl-6">
            Responsable: DIANA CATALINA TENJO MARROQUIN (NIF 60405779M). Finalidad: gestionar tu pedido y entrega. Legitimación: ejecución del contrato y cumplimiento legal. Derechos: acceso, rectificación, supresión y demás derechos en la Política de Privacidad (info@essluxam.com).
          </p>
        </div>

        {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 text-white py-4 px-8 rounded-xl font-semibold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          {loading
            ? "Redirigiendo al pago..."
            : loaded && !user
            ? "Inicia sesión para pagar"
            : "Pedido con obligación de pago"}
        </button>

        {loaded && !user && (
          <p className="text-center text-sm text-gray-500">
            Necesitas una cuenta para finalizar la compra.
          </p>
        )}
      </section>
    </div>
  );
}
