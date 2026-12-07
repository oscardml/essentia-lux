import type { Metadata } from "next";
import ReclamacionesForm from "@/components/ReclamacionesForm";

export const metadata: Metadata = {
  title: "Hojas de Reclamaciones a Distancia",
  description:
    "Canal de atención al consumidor y hojas de reclamaciones a distancia de Essentia Lux Aesthetic Medicine conforme a la normativa de Cantabria y el TRLGDCU.",
  alternates: {
    canonical: "https://www.essluxam.com/reclamaciones",
  },
};

export default function ReclamacionesPage() {
  return (
    <div className="mt-[0px] text-sm leading-relaxed text-darkBg">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">
            Hojas de Reclamaciones a Distancia
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            De conformidad con el artículo 21 del TRLGDCU, la Ley de Cantabria 1/2006 y el Decreto 21/2021 de hojas de reclamaciones, ponemos a tu disposición este canal telemático y nuestros datos completos de atención al consumidor.
          </p>
        </div>

        <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 text-xs sm:text-sm text-gray-700 space-y-2">
          <p>
            <strong>Titular del establecimiento:</strong> DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) · NIF 60405779M · Reg. Sanitario 06/2025/04211
          </p>
          <p>
            <strong>Dirección postal para reclamaciones y devoluciones:</strong> Centro Médico Lealtad, C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander (Cantabria), España
          </p>
          <p>
            <strong>Correo electrónico y teléfono:</strong>{" "}
            <a
              href="mailto:info@essluxam.com"
              className="font-semibold text-primary underline"
            >
              info@essluxam.com
            </a>{" "}
            · +34 691 58 97 89
          </p>
        </section>

        <ReclamacionesForm />

        <section className="rounded-2xl border border-gray-200 bg-white p-6 text-xs sm:text-sm text-gray-700 space-y-3">
          <h2 className="text-base font-bold text-gray-900">
            Modelo oficial del Gobierno de Cantabria y resolución extrajudicial (Ley 7/2017)
          </h2>
          <p className="leading-relaxed">
            También puedes solicitar nuestra hoja de reclamaciones oficial por correo electrónico o descargar el modelo oficial de la Dirección General de Comercio y Consumo del Gobierno de Cantabria a través de{" "}
            <a
              href="https://comercioyconsumodecantabria.es/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              comercioyconsumodecantabria.es
            </a>{" "}
            o{" "}
            <a
              href="https://www.cantabria.es/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              cantabria.es
            </a>
            , y presentarlo ante el Servicio de Consumo de Cantabria o la OMIC de tu municipio si en el plazo máximo de 1 mes no recibieras respuesta satisfactoria.
          </p>
          <p className="leading-relaxed">
            <strong>Resolución alternativa de litigios (Ley 7/2017):</strong> El titular no se encuentra adherido con carácter previo obligatorio a ninguna entidad concreta de resolución alternativa de litigios ni Junta Arbitral de Consumo (sin perjuicio de valorar su sometimiento voluntario caso por caso). Conforme al Reglamento (UE) 2024/3228, la plataforma europea ODR quedó suprimida definitivamente el 20 de julio de 2025.
          </p>
        </section>
      </div>
    </div>
  );
}
