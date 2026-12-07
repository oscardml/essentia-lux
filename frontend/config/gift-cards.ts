export interface GiftCardOption {
  id: string;
  amount: number;
  amountLabel: string;
  title: string;
  summary: string;
  badge?: string;
  badgeTone?: "sage" | "gold" | "dark";
  image: string;
  whatsappMessage: string;
}

export const GIFT_CARD_WHATSAPP_NUMBER = "34691589789";
export const GIFT_CARD_BACK_IMAGE = "/gift-cards/2.jpg";
export const GIFT_CARD_IMAGE_DIMENSIONS = {
  width: 1016,
  height: 709,
} as const;

export const GIFT_CARDS_DATA: GiftCardOption[] = [
  {
    id: "gift-80",
    amount: 80,
    amountLabel: "80",
    title: "Peeling Químico Personalizado",
    summary:
      "Cuidado dermocosmético o procedimiento renovador sujeto a valoración médica previa obligatoria en consulta (excluye medicamentos de prescripción).",
    image: "/gift-cards/Tarjeta de regalo (5).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría solicitar la Tarjeta de Regalo de 80 € (Peeling Químico Personalizado, sujeta a valoración médica previa).",
  },
  {
    id: "gift-100",
    amount: 100,
    amountLabel: "100",
    title: "Bono de Cuidado Facial, Corporal o Dermocosmética",
    summary:
      "Canjeable en dermocosmética o tratamientos sujetos a valoración médica previa obligatoria. Excluye expresamente medicamentos sujetos a prescripción médica.",
    image: "/gift-cards/Tarjeta de regalo.jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría solicitar la Tarjeta de Regalo de 100 € (Bono de cuidado estético sujeto a valoración médica previa).",
  },
  {
    id: "gift-120",
    amount: 120,
    amountLabel: "120",
    title: "Hidrafacial y Dermapen con Vitaminas",
    summary:
      "Cuidado facial orientado a higiene e hidratación cutánea, sujeto a valoración médica previa obligatoria en consulta (excluye medicamentos de prescripción).",
    image: "/gift-cards/Tarjeta de regalo 120.jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría solicitar la Tarjeta de Regalo de 120 € (Hidrafacial y Dermapen con Vitaminas, sujeta a valoración médica previa).",
  },
  {
    id: "gift-300",
    amount: 300,
    amountLabel: "300",
    title: "Bono de Cuidado Médico-Estético Personalizado",
    summary:
      "Canjeable en dermocosmética o procedimientos indicados tras valoración médica previa obligatoria en consulta (excluye medicamentos sujetos a prescripción).",
    badge: "Más regalada",
    badgeTone: "gold",
    image: "/gift-cards/Tarjeta de regalo (2).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría solicitar la Tarjeta de Regalo de 300 € (Bono de cuidado médico-estético sujeto a valoración médica previa).",
  },
  {
    id: "gift-500",
    amount: 500,
    amountLabel: "500",
    title: "Bono Integral de Cuidado Estético Personalizado",
    summary:
      "Diseñado tras valoración médica previa obligatoria e indicación clínica individualizada. Excluye expresamente medicamentos de prescripción médica.",
    image: "/gift-cards/Tarjeta de regalo (3).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría solicitar la Tarjeta de Regalo de 500 € (Bono integral sujeto a valoración médica previa).",
  },
  {
    id: "gift-1000",
    amount: 1000,
    amountLabel: "1.000",
    title: "Bono VIP de Cuidado y Bienestar Estético",
    summary:
      "Programa personalizado de cuidado facial, corporal o dermocosmética sujeto a valoración médica previa obligatoria. Excluye medicamentos con receta médica.",
    badge: "VIP",
    badgeTone: "dark",
    image: "/gift-cards/Tarjeta de regalo (4).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría solicitar la Tarjeta de Regalo de 1.000 € (Bono VIP sujeto a valoración médica previa).",
  },
];

/** Construye la URL de WhatsApp con el mensaje prellenado para la tarjeta elegida. */
export function getGiftCardWhatsAppHref(card: GiftCardOption): string {
  return `https://wa.me/${GIFT_CARD_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    card.whatsappMessage
  )}`;
}
