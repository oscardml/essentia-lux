export interface ProtocoloIntegral {
  id: string;
  file: string;
  nombreCorto: string;
  categoria: string;
  beneficioClinico: string;
  title: string;
  description: string;
  price: string;
  destacado?: boolean;
}

export const PROTOCOLOS_SECTION_COPY = {
  eyebrow: "SINERGIA MÉDICO-ESTÉTICA DE AUTOR",
  title: "Protocolos Integrales",
  description:
    "Experiencias médico-estéticas concebidas en sinergia, como Sculpt Lux y Regenera Lux, para elevar tu armonía natural con resultados visibles, progresivos y duraderos.",
} as const;

export const PROTOCOLOS_WHATSAPP_HREF = `https://wa.me/34691589789?text=${encodeURIComponent(
  "Hola Essentia Lux, me gustaría solicitar una valoración personalizada sobre sus Protocolos Integrales."
)}`;

/**
 * Fuente única de verdad para los Protocolos Integrales.
 * Alimenta tanto el escaparate editorial en portada como la colección completa en /servicios.
 */
export const PROTOCOLOS_INTEGRALES: ProtocoloIntegral[] = [
  {
    id: "sculpt-lux",
    file: "/Sculpt Lux.png",
    nombreCorto: "Sculpt Lux",
    categoria: "Protocolo Corporal",
    beneficioClinico:
      "Remodelación del contorno y firmeza tisular mediante tecnologías médicas combinadas.",
    title: "Remodela tu figura con Sculpt Lux",
    description:
      "1 Sesión de crioterapia, 2 sesiones radiofrecuencia corporal, 1 cavitación, protocolo lipolítico, 10 sesiones de mesoterapia, asesoramiento personalizado y seguimientos.",
    price: "",
    destacado: true,
  },
  {
    id: "regenera-lux",
    file: "/Regenera Lux.jpg",
    nombreCorto: "Regenera Lux",
    categoria: "Protocolo Regenerativo",
    beneficioClinico:
      "Bioestimulación celular profunda, renovación cutánea y pauta dermocosmética médica.",
    title: "Regenera Lux",
    description:
      "Plasma Rico en Plaquetas facial, Peeling facial, asesoramiento dermocósmetico personalizado.",
    price: "",
    destacado: true,
  },
  {
    id: "essentia-fresh",
    file: "/Essentia Fresh.jpg",
    nombreCorto: "Essentia Fresh",
    categoria: "Protocolo Facial",
    beneficioClinico:
      "Revitalización dérmica, expresión descansada y formulación magistral a medida.",
    title: "Essentia Fresh",
    description:
      "1 Sesión de Mesoterapia facial (Skin firm ang lift), 1 sesión con Neuromodulador, asesoramiento personalizado de fórmula magistral.",
    price: "",
    destacado: true,
  },
  {
    id: "renova-lux-capilar",
    file: "/Renova Lux capilar.jpg",
    nombreCorto: "Renova Lux Capilar",
    categoria: "Protocolo Capilar",
    beneficioClinico:
      "Fortalecimiento folicular integral para estimular la densidad y salud capilar.",
    title:
      "Trata la alopecia, fortalece tu cabello y evita la pérdida de tu cabello",
    description:
      "6 Sesiones de Mesoterapia capilar, 2 sesiones Plasma Rico en Plaquetas capilar, pack Tricology Mesoestetic y asesoramiento para tramamientos farmacológico oral.",
    price: "",
  },
  {
    id: "carboxi-glow",
    file: "/Carboxiterapia corporal.jpg",
    nombreCorto: "Carboxi Glow",
    categoria: "Protocolo Luminosidad",
    beneficioClinico:
      "Oxigenación tisular progresiva para devolver luminosidad y uniformidad al rostro.",
    title: "Carboxi Glow",
    description:
      "5 Sesiones de Carboxiterapia facial, asesoramiento personalizado y fórmula magistral.",
    price: "",
  },
  {
    id: "essentia-smile",
    file: "/Essentia Smile.png",
    nombreCorto: "Essentia Smile",
    categoria: "Protocolo Armonización",
    beneficioClinico:
      "Equilibrio y armonía perioral combinando hidratación labial y neuromodulación.",
    title: "Essentia Smile",
    description: "Armonización labial 1 vial, neuromodulador 1 vial.",
    price: "",
  },
  {
    id: "carboxi-eyes",
    file: "/Carboxiterapia facial.jpg",
    nombreCorto: "Carboxi Eyes",
    categoria: "Protocolo Mirada",
    beneficioClinico:
      "Microcirculación y revitalización específica del contorno palpebral.",
    title: "Carboxi Eyes",
    description: "5 Sesiones de Carboxiterapia palpebral.",
    price: "",
  },
];
