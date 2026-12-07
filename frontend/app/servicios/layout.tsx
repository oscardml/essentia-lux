import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Servicios y Protocolos de Medicina Estética",
  description:
    "Tratamientos faciales, corporales, capilares y protocolos integrales en Santander (Unidad U.48 en Centro Médico Lealtad) tras valoración médica individualizada.",
  alternates: {
    canonical: "https://www.essluxam.com/servicios",
  },
};

export default function ServiciosLayout({ children }: { children: ReactNode }) {
  return children;
}
