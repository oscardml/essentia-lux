"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaArrowRight, FaCalendarAlt, FaWhatsapp } from "react-icons/fa";
import { Sparkles } from "lucide-react";
import {
  SERIE_SCULPT,
  SERIE_SCULPT_COPY,
  type SerieSculptNivel,
} from "@/config/protocolos";

interface SerieSculptShowcaseProps {
  /** Permite abrir un nivel concreto desde anclas URL (ej. #protocolo-sculpt-lux). */
  initialNivelId?: SerieSculptNivel["id"] | null;
}

/**
 * Selector interactivo de 3 niveles para la línea corporal Serie Sculpt (Opción A).
 * Ordena los programas por alcance clínico sin lenguaje estigmatizante ni duplicar tarjetas.
 */
export default function SerieSculptShowcase({
  initialNivelId,
}: SerieSculptShowcaseProps) {
  const [activoId, setActivoId] = useState<SerieSculptNivel["id"]>(
    initialNivelId ?? "sculpt-lux"
  );

  useEffect(() => {
    if (initialNivelId) {
      setActivoId(initialNivelId);
    }
  }, [initialNivelId]);

  const nivelActivo =
    SERIE_SCULPT.find((nivel) => nivel.id === activoId) ?? SERIE_SCULPT[1];

  const whatsappHref = `https://wa.me/34691589789?text=${encodeURIComponent(
    `¡Hola! Me gustaría solicitar una valoración médica para conocer el protocolo ${nivelActivo.title} de la Serie Sculpt.`
  )}`;

  return (
    <section
      id="serie-sculpt"
      aria-labelledby="serie-sculpt-titulo"
      className="scroll-mt-44 lg:scroll-mt-52 mt-10 sm:mt-14"
    >
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C59D5F]/35 bg-gradient-to-br from-white via-[#FCFBF8] to-[#F7F2E9] shadow-elegant-lg">
        {/* Línea superior en dorado cepillado */}
        <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#C59D5F]/80 to-transparent" />

        <div className="px-4 py-6 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          {/* Cabecera comparativa */}
          <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C59D5F]/35 bg-[#FAF6EF] px-3.5 py-1 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#AF7E44]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8F642B]">
                {SERIE_SCULPT_COPY.eyebrow}
              </span>
            </div>

            <h3
              id="serie-sculpt-titulo"
              className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 tracking-tight mb-2.5"
            >
              {SERIE_SCULPT_COPY.title}
            </h3>

            <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
              {SERIE_SCULPT_COPY.description}
            </p>
          </div>

          {/* Selector de los 3 niveles progresivos */}
          <div
            role="tablist"
            aria-label="Niveles de la Serie Sculpt"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5 mb-6 sm:mb-8"
          >
            {SERIE_SCULPT.map((nivel) => {
              const esActivo = nivel.id === nivelActivo.id;

              return (
                <button
                  key={nivel.id}
                  type="button"
                  role="tab"
                  aria-selected={esActivo}
                  aria-controls={`panel-${nivel.id}`}
                  id={`tab-${nivel.id}`}
                  onClick={() => setActivoId(nivel.id)}
                  className={`group relative flex flex-col items-start rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 ${
                    esActivo
                      ? "border-[#AF7E44] bg-white shadow-[0_12px_28px_-14px_rgba(175,126,68,0.45)]"
                      : "border-[#C59D5F]/25 bg-[#FAF6EF]/65 hover:border-[#C59D5F]/60 hover:bg-white/90"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                        esActivo ? "text-[#AF7E44]" : "text-[#8F642B]/80"
                      }`}
                    >
                      {nivel.nivelCorto}
                    </span>

                    {nivel.destacadoBadge && (
                      <span className="rounded-full border border-[#6A806C]/30 bg-[#6A806C]/10 px-2 py-0.5 text-[10px] font-semibold text-[#4E6450]">
                        {nivel.destacadoBadge}
                      </span>
                    )}
                  </div>

                  <span className="text-base sm:text-lg font-bold text-gray-800 leading-snug">
                    {nivel.title}
                  </span>

                  <span className="text-xs text-gray-500 mt-0.5">
                    {nivel.subtituloSelector}
                  </span>

                  {/* Indicador inferior sutil para distinguir el nivel seleccionado */}
                  <span
                    aria-hidden="true"
                    className={`mt-2.5 h-0.5 rounded-full transition-all duration-300 ${
                      esActivo
                        ? "w-12 bg-[#AF7E44]"
                        : "w-0 bg-[#C59D5F]/50 group-hover:w-8"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Ficha clínica del nivel seleccionado */}
          <div
            key={nivelActivo.id}
            role="tabpanel"
            id={`panel-${nivelActivo.id}`}
            aria-labelledby={`tab-${nivelActivo.id}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center"
          >
            {/* Columna izquierda: Imagen clínica */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C59D5F]/30 bg-[#FAF6EF] shadow-lg">
                <Image
                  src={nivelActivo.file}
                  alt={nivelActivo.imageAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="inline-block rounded-full border border-white/40 bg-white/95 px-3 py-1 text-xs font-semibold text-[#4E6450] shadow-sm backdrop-blur-sm">
                    {nivelActivo.enfoqueBadge}
                  </span>
                </div>
              </div>
            </div>

            {/* Columna derecha: Narrativa clínica, procedimientos y CTA */}
            <div className="lg:col-span-7 flex flex-col">
              <span className="inline-block self-start rounded-full border border-[#6A806C]/25 bg-[#6A806C]/10 px-3 py-0.5 text-xs font-semibold tracking-wide text-[#4E6450] mb-2.5">
                {nivelActivo.nivelTag}
              </span>

              <h4 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 leading-tight">
                {nivelActivo.title}
              </h4>

              <div className="mb-3.5 rounded-xl border border-[#6A806C]/20 bg-[#6A806C]/5 px-3.5 py-2.5 text-xs sm:text-sm text-[#425544] leading-relaxed">
                <span className="font-semibold text-[#4E6450]">Enfoque clínico: </span>
                {nivelActivo.idealPara}
              </div>

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4">
                {nivelActivo.description}
              </p>

              <div className="mb-4 rounded-xl border border-[#C59D5F]/25 bg-[#FAF6EF]/80 p-3.5 sm:p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F642B] mb-2.5">
                  Procedimientos integrados
                </p>
                <ul className="flex flex-wrap gap-1.5 sm:gap-2">
                  {nivelActivo.procedures.map((procedure) => (
                    <li
                      key={procedure}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C59D5F]/30 bg-white/95 px-2.5 py-1 text-xs font-medium text-gray-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#6A806C] shrink-0"
                      />
                      <span>{procedure}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs italic text-gray-500 leading-relaxed mb-5">
                {nivelActivo.medicalNote}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/separar-cita"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm sm:text-base font-semibold text-white shadow-primary transition-all duration-300 hover:bg-primary/90 hover:shadow-gold"
                >
                  <FaCalendarAlt className="text-sm" aria-hidden="true" />
                  <span>Solicitar valoración médica</span>
                  <FaArrowRight className="text-xs" aria-hidden="true" />
                </Link>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6A806C] px-5 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg transition-all duration-300 hover:bg-[#5a6f5c]"
                >
                  <FaWhatsapp className="text-base sm:text-lg" aria-hidden="true" />
                  <span>Consultar por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
