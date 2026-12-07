import type { Metadata } from "next";
import { condicionesVenta } from "@/data";

export const metadata: Metadata = {
  title: "Condiciones Generales de Contratación",
  description:
    "Condiciones de compra, gastos y plazos de envío, garantía legal de 3 años, derecho de desistimiento de 14 días y reclamaciones en Essentia Lux.",
  alternates: {
    canonical: "https://www.essluxam.com/condiciones-venta",
  },
};

export default function CondicionesVentaPage() {
  return (
    <div className="mt-[0px] text-sm leading-relaxed text-darkBg">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-semibold mb-6">
          Condiciones Generales de Contratación
        </h1>
        <div
          className="text-justify space-y-4"
          dangerouslySetInnerHTML={{ __html: condicionesVenta }}
        />
      </div>
    </div>
  );
}
