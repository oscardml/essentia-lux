"use client";

import { useRef, useState } from "react";
import { RotateCw, Check, Sparkles, MapPin } from "lucide-react";
import { FaWhatsapp, FaArrowRight } from "react-icons/fa";
import {
  GIFT_CARDS_DATA,
  GIFT_CARD_BACK_IMAGE,
  GIFT_CARD_IMAGE_DIMENSIONS,
  getGiftCardWhatsAppHref,
  type GiftCardOption,
} from "@/config/gift-cards";

const BADGE_CLASSES: Record<NonNullable<GiftCardOption["badgeTone"]>, string> = {
  sage: "bg-[#6A806C]/15 text-[#4E6450] border-[#6A806C]/30",
  gold: "bg-[#C59D5F]/20 text-[#8F642B] border-[#C59D5F]/45",
  dark: "bg-[#1F2937] text-[#F5E6CC] border-[#C59D5F]/40",
};

const VALUE_HIGHLIGHTS = [
  "Sujeta a valoración médica previa obligatoria para tratamientos",
  "Excluye expresamente medicamentos sujetos a prescripción médica",
  "Entrega física en clínica o a domicilio (Santander y ciudades cercanas)",
];

/**
 * Selector interactivo de Tarjetas de Regalo para la Campaña de Diciembre.
 * Mantiene la estética marfil cálido, dorado cepillado y verde salvia de las tarjetas reales.
 */
export default function CampanaDiciembreGiftCards() {
  // Seleccionamos por defecto la tarjeta de 300 € ("Más regalada") para destacar el formato estrella.
  const defaultCard =
    GIFT_CARDS_DATA.find((card) => card.amount === 300) ?? GIFT_CARDS_DATA[0];
  const [selectedId, setSelectedId] = useState<string>(defaultCard.id);
  const [showBack, setShowBack] = useState(false);
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  const selectedCard =
    GIFT_CARDS_DATA.find((card) => card.id === selectedId) ?? GIFT_CARDS_DATA[0];

  const preloadImage = (src: string) => {
    if (typeof window === "undefined" || preloadedUrlsRef.current.has(src)) {
      return;
    }
    preloadedUrlsRef.current.add(src);
    const img = new window.Image();
    img.src = src;
  };

  const handleSelectCard = (card: GiftCardOption) => {
    setSelectedId(card.id);
    // Si el usuario estaba viendo el reverso, volvemos al anverso para mostrar la tarjeta elegida.
    if (showBack) {
      setShowBack(false);
    }
  };

  return (
    <section
      aria-labelledby="campana-diciembre-titulo"
      className="relative w-full max-w-5xl mx-auto"
    >
      {/* Halo sutil en dorado cepillado y salvia sin saturar el fondo blanco */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 sm:-inset-4 rounded-[2rem] bg-gradient-to-br from-[#C59D5F]/15 via-transparent to-[#6A806C]/15 blur-2xl opacity-70"
      />

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C59D5F]/35 bg-gradient-to-br from-[#FCF9F4] via-[#FAF4EB] to-[#F5EDE1] shadow-[0_20px_60px_-18px_rgba(175,126,68,0.22)]">
        {/* Franja superior editorial en salvia y dorado cepillado */}
        <div className="h-1 w-full bg-gradient-to-r from-[#6A806C] via-[#C59D5F] to-[#AF7E44]" />

        {/* Destello decorativo muy discreto inspirado en el polvo dorado de la tarjeta */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#C59D5F]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#6A806C]/10 blur-3xl"
        />

        <div className="relative px-5 py-7 sm:px-8 sm:py-10 lg:px-11 lg:py-11">
          {/* 1. Encabezado de campaña */}
          <header className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C59D5F]/40 bg-white/80 px-3.5 py-1 shadow-sm mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-[#AF7E44]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#8F642B]">
                Campaña del Mes · Diciembre
              </span>
            </div>

            <h2
              id="campana-diciembre-titulo"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 tracking-tight leading-tight mb-2.5"
            >
              Regala belleza con{" "}
              <span className="text-primary">alma y precisión</span>
            </h2>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Estas fiestas, sorprende con una experiencia médico-estética exclusiva en Essentia Lux.
            </p>
          </header>

          {/* 2. Contenido principal en 2 columnas en escritorio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Columna izquierda: Visor interactivo 3D de la tarjeta */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div
                className="w-full max-w-md lg:max-w-none"
                style={{ perspective: "1400px" }}
              >
                <div
                  className="relative w-full transition-transform duration-700 ease-out"
                  style={{
                    aspectRatio: `${GIFT_CARD_IMAGE_DIMENSIONS.width} / ${GIFT_CARD_IMAGE_DIMENSIONS.height}`,
                    transformStyle: "preserve-3d",
                    transform: showBack ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Cara frontal (Anverso seleccionado) */}
                  <div
                    className="absolute inset-0 rounded-2xl overflow-hidden border border-[#C59D5F]/45 bg-[#F8F2E9] shadow-[0_22px_45px_-16px_rgba(62,47,28,0.32)]"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <img
                      key={selectedCard.id}
                      src={selectedCard.image}
                      alt={`Tarjeta de regalo Essentia Lux de ${selectedCard.amountLabel} € — ${selectedCard.title}`}
                      width={GIFT_CARD_IMAGE_DIMENSIONS.width}
                      height={GIFT_CARD_IMAGE_DIMENSIONS.height}
                      decoding="async"
                      className="h-full w-full object-cover select-none transition-opacity duration-300"
                    />
                  </div>

                  {/* Cara trasera (Reverso común 2.jpg) */}
                  <div
                    className="absolute inset-0 rounded-2xl overflow-hidden border border-[#C59D5F]/45 bg-[#F8F2E9] shadow-[0_22px_45px_-16px_rgba(62,47,28,0.32)]"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <img
                      src={GIFT_CARD_BACK_IMAGE}
                      alt="Reverso de la Tarjeta de Regalo Essentia Lux con QR y datos del Centro Médico Lealtad"
                      width={GIFT_CARD_IMAGE_DIMENSIONS.width}
                      height={GIFT_CARD_IMAGE_DIMENSIONS.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover select-none"
                    />
                  </div>
                </div>
              </div>

              {/* Botón discreto para girar entre anverso y reverso */}
              <div className="mt-4 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowBack((prev) => !prev)}
                  onMouseEnter={() => preloadImage(GIFT_CARD_BACK_IMAGE)}
                  onFocus={() => preloadImage(GIFT_CARD_BACK_IMAGE)}
                  aria-pressed={showBack}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C59D5F]/45 bg-white/85 hover:bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#4E6450] shadow-sm transition-all duration-200 hover:border-[#AF7E44] hover:text-[#8F642B] cursor-pointer"
                >
                  <RotateCw
                    className={`w-3.5 h-3.5 transition-transform duration-500 ${
                      showBack ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>{showBack ? "Ver anverso" : "Ver reverso"}</span>
                </button>
                <span className="text-[11px] text-gray-500">
                  {showBack
                    ? "Reverso · QR, dirección y condiciones"
                    : `Anverso · Bono de ${selectedCard.amountLabel} €`}
                </span>
              </div>
            </div>

            {/* Columna derecha: Selector de importe, detalle y CTA */}
            <div className="lg:col-span-6 flex flex-col gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary mb-3 text-center lg:text-left">
                  Elige el importe de tu tarjeta
                </p>

                <div
                  role="radiogroup"
                  aria-label="Importe de la tarjeta de regalo"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3"
                >
                  {GIFT_CARDS_DATA.map((card) => {
                    const isSelected = card.id === selectedCard.id;
                    const tone = card.badgeTone ?? "gold";

                    return (
                      <button
                        key={card.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectCard(card)}
                        onMouseEnter={() => preloadImage(card.image)}
                        onFocus={() => preloadImage(card.image)}
                        className={`relative flex flex-col items-center justify-center rounded-xl border px-3 py-3 sm:py-3.5 transition-all duration-200 cursor-pointer text-center min-h-[68px] ${
                          isSelected
                            ? "border-[#AF7E44] bg-primary text-white shadow-primary -translate-y-0.5"
                            : "border-[#C59D5F]/35 bg-white/85 text-gray-800 hover:border-[#AF7E44]/75 hover:bg-white"
                        }`}
                      >
                        {card.badge && (
                          <span
                            className={`mb-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none tracking-wide ${
                              isSelected
                                ? "border-white/40 bg-white/20 text-white"
                                : BADGE_CLASSES[tone]
                            }`}
                          >
                            {card.badge}
                          </span>
                        )}
                        <span className="text-lg sm:text-xl font-bold tracking-tight">
                          {card.amountLabel} €
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detalle dinámico de la tarjeta seleccionada */}
              <div className="rounded-2xl border border-[#C59D5F]/30 bg-white/85 p-4 sm:p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9C703B]">
                    Tarjeta de Regalo · {selectedCard.amountLabel} €
                  </span>
                  {selectedCard.badge && (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        BADGE_CLASSES[selectedCard.badgeTone ?? "gold"]
                      }`}
                    >
                      {selectedCard.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-gray-800 leading-snug mb-1.5">
                  {selectedCard.title}
                </h3>

                <p className="text-sm text-gray-600 leading-relaxed">
                  {selectedCard.summary}
                </p>
              </div>

              {/* Destacado de valor */}
              <ul className="space-y-2 text-xs sm:text-sm text-gray-700">
                {VALUE_HIGHLIGHTS.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6A806C]/15 text-[#4E6450]">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-snug font-medium">{highlight}</span>
                  </li>
                ))}
              </ul>

              {/* Botón CTA principal en dorado sólido */}
              <a
                href={getGiftCardWhatsAppHref(selectedCard)}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3.5 sm:py-4 text-sm sm:text-base font-semibold text-white shadow-primary transition-all duration-300 hover:bg-primary/90 hover:shadow-gold"
              >
                <FaWhatsapp className="text-lg shrink-0" aria-hidden="true" />
                <span>Solicitar Tarjeta de {selectedCard.amountLabel} €</span>
                <FaArrowRight
                  className="text-xs transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* 3. Pie de condiciones discreto */}
          <footer className="mt-7 sm:mt-8 pt-4 border-t border-[#C59D5F]/25 flex items-start sm:items-center justify-center gap-2 text-center text-xs text-gray-600">
            <MapPin
              className="w-3.5 h-3.5 text-[#AF7E44] shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Obligatorio entregar el bono al momento de la visita. Recogida y canje en{" "}
              <span className="font-medium text-gray-700">
                Centro Médico Lealtad (C. Lealtad, 12, Esc A 1º Izda, Santander)
              </span>
              . Cualquier tratamiento queda sujeto a valoración médica previa obligatoria e indicación clínica en consulta, excluyendo expresamente medicamentos sujetos a prescripción médica.
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
