import type { Metadata } from "next";
import { politicaPrivacidad } from "@/data";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description:
    "Información sobre el tratamiento de datos personales y sanitarios (RGPD, LOPDGDD y Ley 41/2002) en Essentia Lux Aesthetic Medicine.",
  alternates: {
    canonical: "https://www.essluxam.com/politica-privacidad",
  },
};

export default function PoliticaPrivacidadPage() {
  return (
    <div className="mt-[0px] text-sm leading-relaxed text-darkBg">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-semibold mb-6">Política de Privacidad</h1>
        <div
          className="text-justify space-y-4"
          dangerouslySetInnerHTML={{ __html: politicaPrivacidad }}
        />
      </div>
    </div>
  );
}
