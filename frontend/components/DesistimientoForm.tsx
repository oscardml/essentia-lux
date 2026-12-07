"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, formatProductName } from "@/types/product";
import {
  AUTO_WITHDRAWAL_DAYS,
  isOrderWithinAutoWithdrawalWindow,
} from "@/config/shipping";

interface WithdrawableOrderItem {
  product_id: string | null;
  product_name: string;
  unit_price_cents: number;
  quantity: number;
}

interface WithdrawableOrder {
  id: string;
  status: string;
  subtotal_cents: number;
  discount_cents: number;
  total_cents: number;
  discount_code: string | null;
  currency: string;
  created_at: string;
  order_items: WithdrawableOrderItem[];
}

interface WithdrawalReceipt {
  orderId: string;
  refundId: string | null;
  refundedCents: number;
  currency: string;
  requestedAt: string;
  emailSent: boolean;
}

export default function DesistimientoForm() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") ?? "";
  const { user, loaded } = useAuth();

  const [orders, setOrders] = useState<WithdrawableOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId);
  const [fullName, setFullName] = useState("");
  const [reason, setReason] = useState("");
  const [sealedConfirmed, setSealedConfirmed] = useState(false);
  const [confirmStep, setConfirmStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<WithdrawalReceipt | null>(null);

  useEffect(() => {
    if (!loaded || !user) return;
    let cancelled = false;

    const loadOrders = async () => {
      setLoadingOrders(true);
      try {
        const res = await fetch("/api/orders/withdrawable");
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;

        const fetchedOrders: WithdrawableOrder[] = json.orders ?? [];
        setOrders(fetchedOrders);
        if (json.user?.fullName) {
          setFullName((prev) => prev || json.user.fullName);
        }

        const eligible = fetchedOrders.filter(
          (o) =>
            o.status === "paid" &&
            isOrderWithinAutoWithdrawalWindow(o.created_at)
        );

        if (
          initialOrderId &&
          eligible.some((o) => o.id === initialOrderId)
        ) {
          setSelectedOrderId(initialOrderId);
        } else if (eligible.length > 0) {
          setSelectedOrderId(eligible[0].id);
        }
      } finally {
        if (!cancelled) setLoadingOrders(false);
      }
    };

    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [loaded, user, initialOrderId]);

  const eligibleOrders = orders.filter(
    (o) =>
      o.status === "paid" && isOrderWithinAutoWithdrawalWindow(o.created_at)
  );

  const selectedOrder =
    eligibleOrders.find((o) => o.id === selectedOrderId) ?? null;

  const handleFirstStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedOrder) {
      setError("Selecciona un pedido válido para desistir.");
      return;
    }
    if (fullName.trim().length < 2) {
      setError("Introduce tu nombre y apellidos completos.");
      return;
    }
    if (!sealedConfirmed) {
      setError(
        "Debes confirmar que el pedido no ha sido entregado o que los productos permanecen precintados y sin abrir (art. 103.e TRLGDCU)."
      );
      return;
    }

    setConfirmStep(true);
  };

  const handleConfirmWithdrawal = async () => {
    if (!selectedOrder) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          fullName: fullName.trim(),
          reason: reason.trim() || undefined,
          sealedConfirmed,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(
          data.error ||
            "No se pudo completar el desistimiento automático. Inténtalo de nuevo."
        );
        setConfirmStep(false);
        return;
      }

      setReceipt({
        orderId: data.orderId,
        refundId: data.refundId ?? null,
        refundedCents: data.refundedCents,
        currency: data.currency || "eur",
        requestedAt: data.requestedAt,
        emailSent: Boolean(data.emailSent),
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === data.orderId ? { ...o, status: "refunded" } : o
        )
      );
      setConfirmStep(false);
    } catch {
      setError("Error de conexión al tramitar la cancelación.");
      setConfirmStep(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <section className="rounded-2xl border border-[#6A806C]/35 bg-white p-6 sm:p-8 shadow-xl space-y-5">
        <div className="inline-flex items-center rounded-full bg-[#6A806C]/15 px-3 py-1 text-xs font-semibold text-[#4E6450]">
          Desistimiento tramitado y reembolso ordenado
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          Justificante de desistimiento en soporte duradero
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Hemos cancelado tu pedido automáticamente y ordenado la devolución íntegra del importe a través de Stripe al mismo medio de pago que utilizaste. El abono suele reflejarse en tu banco en 5 a 10 días laborables.
        </p>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-2">
          <p>
            <strong>Fecha y hora del desistimiento:</strong>{" "}
            {new Date(receipt.requestedAt).toLocaleString("es-ES", {
              dateStyle: "long",
              timeStyle: "short",
              timeZone: "Europe/Madrid",
            })}
          </p>
          <p>
            <strong>Referencia del pedido:</strong> {receipt.orderId}
          </p>
          <p>
            <strong>Importe reembolsado (IVA incluido):</strong>{" "}
            {formatPrice(receipt.refundedCents, receipt.currency)}
          </p>
          {receipt.refundId && (
            <p>
              <strong>Identificador de devolución Stripe:</strong>{" "}
              {receipt.refundId}
            </p>
          )}
          <p>
            <strong>Acuse por correo:</strong>{" "}
            {receipt.emailSent
              ? "Enviado a tu email registrado."
              : "Guarda o imprime este justificante para tus registros."}
          </p>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed">
          Si el paquete ya había sido expedido o entregado, debes devolver los productos <strong>precintados, sin abrir y en perfecto estado original</strong> (art. 103.e TRLGDCU) en C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander, asumiendo el coste directo del envío de devolución conforme a nuestras{" "}
          <Link
            href="/condiciones-venta"
            className="font-semibold text-primary underline"
          >
            Condiciones Generales de Contratación
          </Link>
          .
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Imprimir / Guardar PDF
          </button>
          <Link
            href="/mi-cuenta"
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90"
          >
            Volver a Mi cuenta
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#C59D5F]/35 bg-white p-6 sm:p-8 shadow-xl space-y-5">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-gray-900">
            Cancelación automática y devolución del pedido
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Conforme al art. 102 del TRLGDCU y la Directiva (UE) 2023/2673, dispones de <strong>14 días naturales</strong> desde la recepción del producto para desistir sin necesidad de justificación. Si el pedido cumple los requisitos legales, este formulario cancela la compra y ordena la <strong>devolución automática del importe en Stripe</strong>.
          </p>
        </div>

        {!loaded ? (
          <p className="text-sm text-gray-500">Comprobando tu sesión...</p>
        ) : !user ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
            <p className="text-sm text-gray-700">
              Por seguridad, las compras están vinculadas a tu cuenta de cliente. Inicia sesión para seleccionar tu pedido y ejecutar la cancelación con reembolso automático.
            </p>
            <Link
              href={`/login?redirectTo=${encodeURIComponent(
                initialOrderId
                  ? `/desistimiento?orderId=${initialOrderId}`
                  : "/desistimiento"
              )}`}
              className="inline-block px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90"
            >
              Iniciar sesión para desistir de mi pedido
            </Link>
          </div>
        ) : loadingOrders ? (
          <p className="text-sm text-gray-500">Cargando tus pedidos...</p>
        ) : eligibleOrders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-2">
            <p className="text-sm font-medium text-gray-800">
              No tienes pedidos pagados pendientes o dentro de los últimos {AUTO_WITHDRAWAL_DAYS} días disponibles para cancelación automática online.
            </p>
            <p className="text-xs text-gray-600 leading-relaxed">
              Si recibiste tu pedido hace menos de 14 días naturales y el envío tardó más en llegar, envía el modelo oficial de desistimiento de abajo a{" "}
              <a
                href="mailto:info@essluxam.com"
                className="font-semibold text-primary underline"
              >
                info@essluxam.com
              </a>{" "}
              indicando la fecha de entrega.
            </p>
          </div>
        ) : (
          <form onSubmit={handleFirstStep} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="desistimiento-pedido"
                className="block text-sm font-semibold text-gray-700"
              >
                Selecciona el pedido a cancelar
              </label>
              <select
                id="desistimiento-pedido"
                value={selectedOrderId}
                onChange={(e) => {
                  setSelectedOrderId(e.target.value);
                  setConfirmStep(false);
                }}
                className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
              >
                {eligibleOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    Pedido #{o.id.slice(0, 8).toUpperCase()} ·{" "}
                    {new Date(o.created_at).toLocaleDateString("es-ES")} ·{" "}
                    {formatPrice(o.total_cents, o.currency)}
                  </option>
                ))}
              </select>
            </div>

            {selectedOrder && (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs sm:text-sm space-y-2">
                <p className="font-semibold text-gray-800">
                  Artículos incluidos en el pedido #{selectedOrder.id.slice(0, 8).toUpperCase()}:
                </p>
                <ul className="space-y-1 text-gray-600">
                  {selectedOrder.order_items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-2">
                      <span>
                        {item.quantity} ×{" "}
                        {item.product_id
                          ? formatProductName(item.product_name)
                          : item.product_name}
                      </span>
                      <span className="font-medium whitespace-nowrap">
                        {formatPrice(
                          item.unit_price_cents * item.quantity,
                          selectedOrder.currency
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="pt-2 border-t border-gray-200 font-bold text-gray-900 flex justify-between">
                  <span>Importe total a devolver (IVA incluido)</span>
                  <span>
                    {formatPrice(
                      selectedOrder.total_cents,
                      selectedOrder.currency
                    )}
                  </span>
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="desistimiento-nombre"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Nombre y apellidos del comprador
                </label>
                <input
                  id="desistimiento-nombre"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu nombre completo"
                  className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="desistimiento-email"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Correo de confirmación
                </label>
                <input
                  id="desistimiento-email"
                  type="email"
                  disabled
                  value={user.email ?? ""}
                  className="w-full p-3 border-2 border-gray-100 rounded-xl bg-gray-100 text-gray-500 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="desistimiento-motivo"
                className="block text-sm font-semibold text-gray-700"
              >
                Motivo (opcional — no es necesario justificar el desistimiento)
              </label>
              <textarea
                id="desistimiento-motivo"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Campo opcional"
                className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
              />
            </div>

            <div className="rounded-xl border border-[#C59D5F]/30 bg-[#FAF6EF]/70 p-3.5 space-y-2">
              <label
                htmlFor="desistimiento-precinto"
                className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 cursor-pointer select-none"
              >
                <input
                  id="desistimiento-precinto"
                  type="checkbox"
                  checked={sealedConfirmed}
                  onChange={(e) => {
                    setSealedConfirmed(e.target.checked);
                    setError(null);
                  }}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary shrink-0"
                />
                <span className="leading-relaxed">
                  Declaro que todavía no he recibido el envío, o que los productos dermocosméticos permanecen <strong>precintados, sin abrir y sin haber sido desprecintados</strong> tras la entrega (art. 103.e TRLGDCU), asumiendo el coste directo de devolución si ya fueron entregados.
                </span>
              </label>
              <p className="text-[11px] text-gray-500 pl-6">
                Responsable RGPD: DIANA CATALINA TENJO MARROQUIN (NIF 60405779M, info@essluxam.com). Finalidad: tramitar el desistimiento y reembolso legal. Derechos en{" "}
                <Link
                  href="/politica-privacidad"
                  className="underline text-primary"
                >
                  Política de Privacidad
                </Link>
                .
              </p>
            </div>

            {error && (
              <p className="text-red-600 text-sm font-medium">{error}</p>
            )}

            {!confirmStep ? (
              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-6 rounded-xl font-semibold text-base transition-colors cursor-pointer"
              >
                Solicitar desistimiento del pedido
              </button>
            ) : (
              <div className="rounded-xl border-2 border-red-200 bg-red-50/70 p-4 space-y-3">
                <p className="text-sm font-semibold text-red-900">
                  Confirmación final (Directiva UE 2023/2673): ¿deseas desistir de este contrato ahora?
                </p>
                <p className="text-xs text-red-800">
                  Esta acción cancelará el pedido de forma irreversible y emitirá el reembolso inmediato en Stripe por importe de{" "}
                  <strong>
                    {selectedOrder
                      ? formatPrice(
                          selectedOrder.total_cents,
                          selectedOrder.currency
                        )
                      : ""}
                  </strong>
                  .
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmWithdrawal}
                    className="flex-1 bg-red-700 hover:bg-red-800 text-white py-3 px-5 rounded-xl font-semibold text-sm disabled:opacity-50 cursor-pointer"
                  >
                    {submitting
                      ? "Procesando cancelación y reembolso..."
                      : "Confirmar desistimiento y devolución"}
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setConfirmStep(false)}
                    className="px-5 py-3 rounded-xl border border-gray-300 bg-white text-gray-700 font-semibold text-sm hover:bg-gray-50 cursor-pointer"
                  >
                    Volver
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </section>

      {/* Modelo oficial Anexo I.B del TRLGDCU */}
      <section className="rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8 text-xs sm:text-sm text-gray-700 space-y-3">
        <h2 className="text-lg font-bold text-gray-900">
          Modelo de formulario de desistimiento (Anexo I.B del RDL 1/2007 TRLGDCU)
        </h2>
        <p className="text-gray-600">
          (Solo debes cumplimentar y enviar el presente formulario si prefieres remitir tu desistimiento por correo electrónico o postal en lugar de usar la cancelación automática superior)
        </p>
        <div className="rounded-xl bg-white border border-gray-200 p-4 space-y-2 leading-relaxed font-mono text-xs">
          <p>
            A la atención de DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine), NIF 60405779M, domicilio profesional en Centro Médico Lealtad, C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander (Cantabria), correo electrónico: info@essluxam.com:
          </p>
          <p>
            Por la presente le comunico que desisto de mi contrato de venta del siguiente bien: [indicar referencia de pedido y productos]
          </p>
          <p>Pedido realizado el: [fecha] / Recibido el: [fecha]</p>
          <p>Nombre del consumidor y usuario: [nombre y apellidos]</p>
          <p>Domicilio del consumidor y usuario: [dirección completa]</p>
          <p>Firma del consumidor y usuario (solo si el presente formulario se presenta en papel) y fecha: [fecha]</p>
        </div>
      </section>
    </div>
  );
}
