import { Suspense } from "react";
import type { Metadata } from "next";
import DesistimientoForm from "@/components/DesistimientoForm";

export const metadata: Metadata = {
  title: "Desistimiento y Cancelación de Pedidos",
  description:
    "Ejerce tu derecho legal de desistimiento en 14 días naturales con cancelación automática y devolución del importe en Essentia Lux Aesthetic Medicine.",
  alternates: {
    canonical: "https://www.essluxam.com/desistimiento",
  },
};

export default function DesistimientoPage() {
  return (
    <div className="mt-[0px] text-sm leading-relaxed text-darkBg">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">
            Formulario de Desistimiento
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            Canal electrónico para ejercer el derecho de desistimiento (14 días naturales) conforme al TRLGDCU y la Directiva (UE) 2023/2673.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="text-sm text-gray-500">Cargando formulario...</p>
          }
        >
          <DesistimientoForm />
        </Suspense>
      </div>
    </div>
  );
}
