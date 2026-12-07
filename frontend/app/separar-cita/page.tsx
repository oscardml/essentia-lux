import type { Metadata } from "next";
import Reservar from "@/components/reservar";

export const metadata: Metadata = {
  title: "Reservar Cita",
  description:
    "Agenda tu cita presencial de valoración médico-estética con la Dra. Diana Catalina Tenjo Marroquín en Centro Médico Lealtad, Santander, a través de Doctoralia.",
  alternates: {
    canonical: "https://www.essluxam.com/separar-cita",
  },
};

export default function SepararCitaPage() {
  return (
    <div className="mt-[0px] text-xl leading-relaxed text-secondary">
      <Reservar />
    </div>
  );
}
