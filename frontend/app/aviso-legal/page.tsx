import type { Metadata } from "next";
import { avisoLegal } from "@/data";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description:
    "Información legal LSSI-CE, titularidad profesional, Registro Sanitario 06/2025/04211 (Unidad U.48 en Centro Médico Lealtad) y colegiación médica de Essentia Lux Aesthetic Medicine.",
  alternates: {
    canonical: "https://www.essluxam.com/aviso-legal",
  },
};

export default function AvisoLegalPage() {
  return (
    <div className="mt-[0px] text-sm leading-relaxed text-darkBg">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-semibold mb-6">Aviso Legal</h1>
        <div
          className="text-justify space-y-4"
          dangerouslySetInnerHTML={{ __html: avisoLegal }}
        />
      </div>
    </div>
  );
}
