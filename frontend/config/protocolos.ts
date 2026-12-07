export interface ProtocoloIntegral {
  id: string;
  file: string;
  nombreCorto: string;
  categoria: string;
  beneficioClinico: string;
  title: string;
  description: string;
  procedures: string[];
  medicalNote?: string;
  price: string;
  destacado?: boolean;
  active?: boolean;
}

export interface SerieSculptNivel {
  id: "sculpt" | "sculpt-lux" | "sculpt-lux-intensive";
  nivelCorto: string;
  nivelTag: string;
  destacadoBadge?: string;
  subtituloSelector: string;
  title: string;
  enfoqueBadge: string;
  idealPara: string;
  file: string;
  imageAlt: string;
  description: string;
  procedures: string[];
  medicalNote: string;
}

export interface ProtocoloDestacadoHome {
  id: string;
  href: string;
  file: string;
  alt: string;
  categoria: string;
  nombreCorto: string;
  beneficioClinico: string;
}

export const PROTOCOLOS_SECTION_COPY = {
  eyebrow: "SINERGIA MÉDICO-ESTÉTICA DE AUTOR",
  title: "Protocolos Integrales",
  description:
    "Experiencias médico-estéticas concebidas en sinergia, como Sculpt Lux y Regenera Lux, para favorecer la armonía natural con resultados progresivos adaptados a cada paciente.",
  medicalNote:
    "La combinación exacta, secuencia y número de sesiones se adaptan de forma personalizada tras la valoración médica inicial.",
} as const;

export const SERIE_SCULPT_COPY = {
  eyebrow: "ARQUITECTURA CORPORAL · SERIE SCULPT",
  title: "Remodelación corporal en tres grados de intensidad",
  description:
    "Tres protocolos progresivos concebidos para adaptarse a tu composición física y objetivo estético, desde la definición puntual hasta el acompañamiento médico global.",
} as const;

export const PROTOCOLOS_WHATSAPP_HREF = `https://wa.me/34691589789?text=${encodeURIComponent(
  "Hola Essentia Lux, me gustaría solicitar una valoración personalizada sobre sus Protocolos Integrales."
)}`;

const DEFAULT_PROTOCOL_MEDICAL_NOTE =
  "Intensidad y duración diseñadas a medida según diagnóstico en consulta.";

/**
 * Escala progresiva de remodelación corporal (Opción A: selector comparativo en /servicios).
 * Mantiene una progresión terapéutica clínica sin lenguaje estigmatizante.
 */
export const SERIE_SCULPT: SerieSculptNivel[] = [
  {
    id: "sculpt",
    nivelCorto: "Nivel I",
    nivelTag: "Nivel I · Definición Focalizada",
    subtituloSelector: "Definición focalizada",
    title: "Sculpt",
    enfoqueBadge: "Adiposidad localizada leve",
    idealPara:
      "Pensado para siluetas armónicas que buscan estilizar áreas concretas y ganar tonicidad.",
    file: "/Sculpt.jpeg",
    imageAlt: "Tratamiento médico corporal Sculpt para definición localizada",
    description:
      "Abordaje de precisión que actúa sobre zonas rebeldes, estimula el drenaje linfático y optimiza la firmeza cutánea mediante apoyo nutricional y aparatología selectiva.",
    procedures: [
      "Protocolo personalizado de mesoterapia corporal",
      "Cavitación ultrasónica",
      "Maderoterapia",
      "Presoterapia",
      "Pauta nutricional personalizada",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
  },
  {
    id: "sculpt-lux",
    nivelCorto: "Nivel II",
    nivelTag: "Nivel II · Remodelación Avanzada",
    destacadoBadge: "Protocolo Insignia",
    subtituloSelector: "Remodelación avanzada",
    title: "Sculpt Lux",
    enfoqueBadge: "Remodelación multizona",
    idealPara:
      "Indicado cuando existe mayor acúmulo en varias regiones y se busca reducir volumen preservando la elasticidad del tejido.",
    file: "/Sculpt-lux.jpg",
    imageAlt: "Protocolo Sculpt Lux de remodelación corporal avanzada",
    description:
      "Abordaje integral para tratar la adiposidad localizada, estilizar el contorno y mejorar la estructura cutánea bajo criterio clínico.",
    procedures: [
      "Criolipólisis médica (crioterapia)",
      "Radiofrecuencia corporal",
      "Cavitación ultrasónica",
      "Protocolo personalizado de mesoterapia corporal",
      "Asesoramiento individualizado",
      "Seguimiento clínico continuo",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
  },
  {
    id: "sculpt-lux-intensive",
    nivelCorto: "Nivel III",
    nivelTag: "Nivel III · Transformación Médica",
    subtituloSelector: "Transformación integral",
    title: "Sculpt Lux Intensive",
    enfoqueBadge: "Reducción global y control ponderal",
    idealPara:
      "Diseñado para acompañar procesos de descenso de peso, remodelar la figura de manera progresiva y proteger la tonicidad de la piel.",
    file: "/Sculpt-lux-intensive.jpeg",
    imageAlt: "Programa médico corporal Sculpt Lux Intensive",
    description:
      "Programa clínico de alta intensidad que coordina supervisión metabólica con tecnologías avanzadas de modelado, drenaje y reafirmación.",
    procedures: [
      "Criolipólisis médica",
      "Radiofrecuencia corporal",
      "Cavitación ultrasónica",
      "Lipoláser no invasivo",
      "Protocolo personalizado de mesoterapia corporal",
      "Maderoterapia",
      "Presoterapia",
      "Seguimiento y pauta médica personalizada en consulta",
      "Asesoramiento nutricional personalizado",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
  },
];

/**
 * Protocolos faciales, regenerativos, capilares y de mirada mostrados en el grid de /servicios.
 * La línea corporal Serie Sculpt vive en su selector comparativo superior para evitar duplicados.
 */
export const PROTOCOLOS_INTEGRALES: ProtocoloIntegral[] = [
  {
    id: "regenera-lux",
    file: "/Regenera Lux.jpg",
    nombreCorto: "Regenera Lux",
    categoria: "Protocolo Regenerativo",
    beneficioClinico:
      "Renovación celular profunda para restaurar tonicidad y calidad de la piel.",
    title: "Regenera Lux",
    description:
      "Sinergia regenerativa enfocada en estimular el colágeno, unificar la textura cutánea y devolver luminosidad al rostro desde el interior.",
    procedures: [
      "Bioestimulación facial con plasma rico en plaquetas",
      "Peeling químico médico",
      "Asesoramiento dermocosmético personalizado",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
    price: "",
    destacado: true,
  },
  {
    id: "essentia-fresh",
    file: "/Essentia Fresh.jpg",
    nombreCorto: "Essentia Fresh",
    categoria: "Protocolo Facial",
    beneficioClinico:
      "Revitalización dérmica, expresión descansada y equilibrio cutáneo a medida.",
    title: "Essentia Fresh",
    description:
      "Abordaje estético orientado a redensificar el tejido, suavizar los signos de fatiga y proyectar un rostro fresco, firme y natural.",
    procedures: [
      "Protocolo personalizado de mesoterapia facial (Skin Firm & Lift)",
      "Seguimiento y pauta médica personalizada en consulta",
      "Asesoramiento en dermocosmética de uso médico personalizado",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
    price: "",
    destacado: true,
  },
  {
    id: "renova-lux-capilar",
    file: "/Renova Lux capilar.jpg",
    nombreCorto: "Renova Lux Capilar",
    categoria: "Protocolo Capilar",
    beneficioClinico:
      "Fortalecimiento folicular integral para estimular la densidad y salud del cabello.",
    title: "Renova Lux Capilar",
    description:
      "Abordaje tricológico concebido para nutrir la raíz, activar la microcirculación del cuero cabelludo y estimular un crecimiento vigoroso y resistente.",
    procedures: [
      "Protocolo personalizado de mesoterapia capilar",
      "Bioestimulación con plasma rico en plaquetas",
      "Seguimiento y pauta médica capilar personalizada en consulta",
      "Valoración tricológica personalizada en consulta",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
    price: "",
  },
  {
    id: "carboxi-glow",
    file: "/Carboxiterapia facial.jpg",
    nombreCorto: "Carboxi Glow",
    categoria: "Protocolo Luminosidad",
    beneficioClinico:
      "Oxigenación tisular para devolver luminosidad y uniformidad al rostro.",
    title: "Carboxi Glow",
    description:
      "Protocolo orientado a reactivar la microcirculación dérmica, afinar la textura de la piel y potenciar una tez radiante y homogénea.",
    procedures: [
      "Carboxiterapia facial",
      "Asesoramiento médico-estético",
      "Dermocosmética de uso médico personalizado",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
    price: "",
  },
  {
    id: "essentia-smile",
    file: "/Essentia Smile.png",
    nombreCorto: "Essentia Smile",
    categoria: "Protocolo Armonización",
    beneficioClinico:
      "Equilibrio perioral y definición natural de la sonrisa.",
    title: "Essentia Smile",
    description:
      "Protocolo de alta precisión diseñado para suavizar la tensión muscular y potenciar la hidratación y el volumen sutil respetando la anatomía facial.",
    procedures: [
      "Armonización labial con ácido hialurónico",
      "Seguimiento y pauta médica perioral personalizada en consulta",
    ],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
    price: "",
  },
  {
    // Desactivado temporalmente por petición del centro; mantener aquí facilita reactivarlo sin perder texto.
    active: false,
    id: "carboxi-eyes",
    file: "/Carboxiterapia facial.jpg",
    nombreCorto: "Carboxi Eyes",
    categoria: "Protocolo Mirada",
    beneficioClinico:
      "Descongestión del contorno ocular para atenuar ojeras y aportar frescura.",
    title: "Carboxi Eyes",
    description:
      "Tratamiento médico que estimula la microcirculación local, reduce los signos de fatiga y aporta firmeza a la mirada.",
    procedures: ["Carboxiterapia palpebral"],
    medicalNote: DEFAULT_PROTOCOL_MEDICAL_NOTE,
    price: "",
  },
];

export const PROTOCOLOS_ACTIVOS = PROTOCOLOS_INTEGRALES.filter(
  (protocolo) => protocolo.active !== false
);

export const TOTAL_PROTOCOLOS_AUTOR =
  SERIE_SCULPT.length + PROTOCOLOS_ACTIVOS.length;

export const PROTOCOLOS_DESTACADOS_HOME: ProtocoloDestacadoHome[] = [
  ...PROTOCOLOS_ACTIVOS.filter((protocolo) => protocolo.destacado).map(
    (protocolo) => ({
      id: protocolo.id,
      href: `/servicios?seccion=protocolos#protocolo-${protocolo.id}`,
      file: protocolo.file,
      alt: `${protocolo.nombreCorto} — ${protocolo.categoria}`,
      categoria: protocolo.categoria,
      nombreCorto: protocolo.nombreCorto,
      beneficioClinico: protocolo.beneficioClinico,
    })
  ),
  {
    id: "serie-sculpt",
    href: "/servicios?seccion=protocolos#serie-sculpt",
    file: "/Sculpt-lux.jpg",
    alt: "Serie Sculpt — Protocolos corporales en tres grados de intensidad",
    categoria: "Serie Corporal · 3 Niveles",
    nombreCorto: "Serie Sculpt",
    beneficioClinico:
      "Definición focalizada, remodelación avanzada o transformación médica supervisada.",
  },
];
