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
      "Tratamiento médico-estético renovador adaptado a las necesidades de tu piel para devolverle luminosidad, suavidad y uniformidad.",
    badge: "Experiencia Flash",
    badgeTone: "sage",
    image: "/gift-cards/Tarjeta de regalo (5).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría adquirir la Tarjeta de Regalo de 80 € (Peeling Químico Personalizado) de la campaña de diciembre.",
  },
  {
    id: "gift-100",
    amount: 100,
    amountLabel: "100",
    title: "Válido para todos los productos y tratamientos",
    summary:
      "Libertad total para canjear en cualquiera de nuestros procedimientos faciales, corporales o línea dermocosmética.",
    image: "/gift-cards/Tarjeta de regalo.jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría adquirir la Tarjeta de Regalo de 100 € (Válido para todos los productos y tratamientos) de la campaña de diciembre.",
  },
  {
    id: "gift-120",
    amount: 120,
    amountLabel: "120",
    title: "Hidrafacial y Dermapen con Vitaminas",
    summary:
      "Protocolo combinado de higiene facial profunda, hidratación intensiva y bioestimulación vitamínica para una piel radiante.",
    image: "/gift-cards/Tarjeta de regalo 120.jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría adquirir la Tarjeta de Regalo de 120 € (Hidrafacial y Dermapen con Vitaminas) de la campaña de diciembre.",
  },
  {
    id: "gift-300",
    amount: 300,
    amountLabel: "300",
    title: "Válido para todos los productos y tratamientos",
    summary:
      "Nuestro bono más elegido para combinar tratamientos faciales avanzados, armonización o dermocosmética médica.",
    badge: "Más regalada",
    badgeTone: "gold",
    image: "/gift-cards/Tarjeta de regalo (2).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría adquirir la Tarjeta de Regalo de 300 € (Válido para todos los productos y tratamientos) de la campaña de diciembre.",
  },
  {
    id: "gift-500",
    amount: 500,
    amountLabel: "500",
    title: "Válido para todos los productos y tratamientos",
    summary:
      "Experiencia médico-estética integral diseñada a medida tras valoración clínica personalizada en el centro.",
    image: "/gift-cards/Tarjeta de regalo (3).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría adquirir la Tarjeta de Regalo de 500 € (Válido para todos los productos y tratamientos) de la campaña de diciembre.",
  },
  {
    id: "gift-1000",
    amount: 1000,
    amountLabel: "1.000",
    title: "Válido para todos los productos y tratamientos",
    summary:
      "Nuestro obsequio más exclusivo para programas completos de cuidado y rejuvenecimiento facial o corporal.",
    badge: "VIP",
    badgeTone: "dark",
    image: "/gift-cards/Tarjeta de regalo (4).jpg",
    whatsappMessage:
      "Hola Essentia Lux, me gustaría adquirir la Tarjeta de Regalo de 1.000 € (Válido para todos los productos y tratamientos) de la campaña de diciembre.",
  },
];

/** Construye la URL de WhatsApp con el mensaje prellenado para la tarjeta elegida. */
export function getGiftCardWhatsAppHref(card: GiftCardOption): string {
  return `https://wa.me/${GIFT_CARD_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    card.whatsappMessage
  )}`;
}
