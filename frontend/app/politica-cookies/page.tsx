import type { Metadata } from "next";
import { politicaCookies } from "@/data";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description:
    "Detalle e inventario de cookies técnicas y analíticas de Essentia Lux Aesthetic Medicine conforme a la Guía AEPD y art. 22.2 LSSI-CE.",
  alternates: {
    canonical: "https://www.essluxam.com/politica-cookies",
  },
};

export default function PoliticaCookiesPage() {
  return (
    <div className="mt-[0px] text-sm leading-relaxed text-darkBg">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-semibold mb-6">Política de Cookies</h1>
        <div
          className="text-justify space-y-4"
          dangerouslySetInnerHTML={{ __html: politicaCookies }}
        />
      </div>
    </div>
  );
}
