import type { Metadata } from "next";
import Introduction from "@/components/introduction";

export const metadata: Metadata = {
  title: "Sobre Nosotros · Dra. Diana Catalina Tenjo Marroquín",
  description:
    "Conoce la consulta médico-estética de la Dra. Diana Catalina Tenjo Marroquín (Colegiada 390860228) en Centro Médico Lealtad, Santander (Reg. Sanitario 06/2025/04211 · Unidad U.48).",
  alternates: {
    canonical: "https://www.essluxam.com/sobre-nosotros",
  },
};

export default function SobreNosotrosPage() {
  return (
    <div className="mt-[0px] text-xl leading-relaxed">
      <Introduction />
    </div>
  );
}
