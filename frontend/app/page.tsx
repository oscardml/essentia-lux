import type { Metadata } from "next";
import HomePageClient from "@/components/HomePageClient";

export const metadata: Metadata = {
  title:
    "Essentia Lux - Medicina Estética en Santander | Dra. Diana Catalina Tenjo",
  description:
    "Medicina estética en Santander (Unidad U.48 en Centro Médico Lealtad) por la Dra. Diana Catalina Tenjo Marroquín. Tratamientos faciales, corporales, capilares y tienda dermocosmética.",
  alternates: {
    canonical: "https://www.essluxam.com",
  },
};

export default function HomePage() {
  return <HomePageClient />;
}
