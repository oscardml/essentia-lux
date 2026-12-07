"use client";

import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  PROTOCOLOS_DESTACADOS_HOME,
  PROTOCOLOS_INTEGRALES,
  PROTOCOLOS_SECTION_COPY,
  PROTOCOLOS_WHATSAPP_HREF,
  TOTAL_PROTOCOLOS_AUTOR,
} from "@/config/protocolos";

/**
 * Escaparate editorial para presentar los Protocolos Integrales en portada,
 * enlazado a la colección completa y a cada protocolo individual en /servicios.
 */
export default function ProtocolosIntegralesShowcase() {
  const restantesCount = PROTOCOLOS_INTEGRALES.filter(
    (protocolo) => !protocolo.destacado
  ).length;

  return (
    <section
      aria-labelledby="protocolos-integrales-titulo"
      className="relative w-full max-w-5xl mx-auto"
    >
      {/* Halo sutil champagne y salvia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#6A806C]/10 via-transparent to-[#C59D5F]/15 blur-2xl opacity-75"
      />

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C59D5F]/35 bg-gradient-to-br from-white via-[#FCFBF8] to-[#F7F2E9] shadow-elegant-lg">
        {/* Línea superior discreta en dorado cepillado */}
        <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#C59D5F]/80 to-transparent" />

        <div className="px-5 py-7 sm:px-8 sm:py-10 lg:px-11 lg:py-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Columna izquierda: Presentación editorial + CTAs */}
            <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C59D5F]/35 bg-[#FAF6EF] px-3.5 py-1 mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#AF7E44]" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8F642B]">
                  {PROTOCOLOS_SECTION_COPY.eyebrow}
                </span>
              </div>

              <h2
                id="protocolos-integrales-titulo"
                className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-gray-800 tracking-tight leading-tight"
              >
                {PROTOCOLOS_SECTION_COPY.title}
              </h2>

              <div
                aria-hidden="true"
                className="w-14 h-0.5 bg-gradient-to-r from-[#AF7E44] to-[#6A806C] rounded-full my-4"
              />

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4 max-w-md lg:max-w-none">
                {PROTOCOLOS_SECTION_COPY.description}
              </p>

              <p className="text-xs italic text-gray-500 leading-relaxed mb-4 max-w-md lg:max-w-none">
                {PROTOCOLOS_SECTION_COPY.medicalNote}
              </p>

              <p className="text-xs font-medium tracking-wide text-[#4E6450] mb-6">
                Colección clínica · {TOTAL_PROTOCOLOS_AUTOR} protocolos de autor
              </p>

              <div className="w-full sm:w-auto flex flex-col items-center lg:items-start gap-3.5">
                <Link
                  href="/servicios?seccion=protocolos#protocolos-integrales"
                  scroll={false}
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-primary transition-all duration-300 hover:bg-primary/90 hover:shadow-gold"
                >
                  <span>Explorar Protocolos Integrales</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>

                <a
                  href={PROTOCOLOS_WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4E6450] hover:text-[#8F642B] transition-colors duration-200 underline decoration-[#6A806C]/35 underline-offset-4 hover:decoration-[#AF7E44]/60"
                >
                  <FaWhatsapp className="text-sm text-[#6A806C]" aria-hidden="true" />
                  <span>Solicitar valoración personalizada</span>
                </a>
              </div>
            </div>

            {/* Columna derecha: Escaparate visual de protocolos destacados */}
            <div className="lg:col-span-7 flex flex-col gap-3.5">
              {PROTOCOLOS_DESTACADOS_HOME.map((protocolo) => (
                <Link
                  key={protocolo.id}
                  href={protocolo.href}
                  scroll={false}
                  className="group relative flex items-center gap-4 rounded-2xl border border-[#C59D5F]/30 bg-white/95 p-3.5 sm:p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#AF7E44]/75 hover:shadow-[0_14px_34px_-14px_rgba(175,126,68,0.25)]"
                >
                  {/* Miniatura visual del protocolo */}
                  <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-[#C59D5F]/25 bg-[#FAF6EE]">
                    <img
                      src={protocolo.file}
                      alt={protocolo.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Información clínica y enlace */}
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full border border-[#6A806C]/25 bg-[#6A806C]/10 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#4E6450] mb-1.5">
                      {protocolo.categoria}
                    </span>

                    <h3 className="text-base sm:text-lg font-bold text-gray-800 group-hover:text-primary transition-colors duration-200 leading-snug">
                      {protocolo.nombreCorto}
                    </h3>

                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-2 mt-0.5">
                      {protocolo.beneficioClinico}
                    </p>

                    <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <span>Descubrir protocolo</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}

              {restantesCount > 0 && (
                <div className="pt-1 text-center lg:text-right">
                  <Link
                    href="/servicios?seccion=protocolos#protocolos-integrales"
                    scroll={false}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-primary transition-colors duration-200"
                  >
                    <span>
                      +{restantesCount} protocolos faciales, capilares y de mirada en la colección completa
                    </span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
