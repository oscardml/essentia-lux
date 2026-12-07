import Link from "next/link";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";

/**
 * Resumen visual de envíos, garantía legal y derecho de desistimiento
 * mostrado en la ficha completa y en la vista rápida del catálogo.
 */
export default function ProductTrustHighlights({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#C59D5F]/30 bg-[#FAF6EF]/65 ${
        compact ? "p-3.5 space-y-2" : "p-4 sm:p-5 space-y-3"
      }`}
    >
      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
        <Truck
          className="w-4 h-4 text-[#AF7E44] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="leading-snug">
          <strong>Envío en 24–48 h hábiles con seguimiento:</strong> Gratis en Santander y entorno (~20 km); 10,00 € en el resto de España.
        </p>
      </div>

      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
        <ShieldCheck
          className="w-4 h-4 text-[#6A806C] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="leading-snug">
          <strong>Garantía legal de 3 años:</strong> Dermocosmética original adquirida a través de consulta médica autorizada.
        </p>
      </div>

      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
        <RotateCcw
          className="w-4 h-4 text-[#AF7E44] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="leading-snug">
          <strong>Desistimiento en 14 días naturales</strong> (productos precintados sin abrir). Consulta las{" "}
          <Link
            href="/condiciones-venta"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
          >
            Condiciones de Contratación
          </Link>{" "}
          o el{" "}
          <Link
            href="/desistimiento"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
          >
            formulario de desistimiento
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
