"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowRight, FaStar, FaRegClock } from "react-icons/fa";
import { promociones as todasLasPromociones } from "@/data";
import { DECEMBER_GIFT_CARDS_ENABLED } from "@/config/features";
import CampanaDiciembreGiftCards from "./CampanaDiciembreGiftCards";
import ProtocolosIntegralesShowcase from "./ProtocolosIntegralesShowcase";

// Solo se muestran en el panel las campañas que no estén marcadas con activa: false.
const promociones = todasLasPromociones.filter((p) => p.activa !== false);

const INTERVALO_MS = 6000;

export default function PanelPromociones() {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado || promociones.length <= 1) return;

    const id = setInterval(
      () => setIndice((i) => (i + 1) % promociones.length),
      INTERVALO_MS
    );
    return () => clearInterval(id);
  }, [pausado]);

  const promo = promociones[indice];

  return (
    <div className="w-full space-y-8 sm:space-y-10">
      {DECEMBER_GIFT_CARDS_ENABLED && <CampanaDiciembreGiftCards />}

      <ProtocolosIntegralesShowcase />

      {promociones.length > 0 && promo && (
        <div
          className="relative w-full max-w-3xl mx-auto"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
        >
      {/* Halo dorado de fondo */}
      <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-secondary/10 to-primary/20 rounded-3xl blur-2xl opacity-60 animate-pulse" />

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/20 bg-white shadow-elegant-lg">
        {/* Franja superior de marca */}
        <div className="h-1.5 w-full bg-gradient-to-r from-secondary via-primary to-secondary" />

        <div className="p-6 sm:p-8 md:p-10">
          {/* Solo las promociones destacadas del mes llevan rótulo; las
              demás van directas al título. */}
          <AnimatePresence mode="wait">
            {promo.cabecera && (
              <motion.div
                key={`cab-${promo.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-center gap-2 mb-4"
              >
                <FaStar className="text-primary" />
                <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-primary">
                  {promo.cabecera}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Las promociones tienen alturas muy distintas (la del mes lleva
              tratamientos con precio). Con `layout` el panel ajusta su alto
              con una transición en vez de dar un salto. */}
          <motion.div
            layout
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative flex items-center justify-center"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={promo.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="text-center w-full"
              >
                {/* En la promoción del mes la etiqueta va arriba, bajo su
                    rótulo. En las demás va debajo del título, que además se
                    pinta en dorado al no llevar rótulo encima. */}
                {promo.cabecera && (
                  <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
                    {promo.etiqueta}
                  </span>
                )}

                <h3
                  className={`text-xl sm:text-2xl md:text-3xl font-bold mb-3 leading-tight ${
                    promo.cabecera ? "text-gray-800" : "text-primary"
                  }`}
                >
                  {promo.titulo}
                </h3>

                {!promo.cabecera && (
                  <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
                    {promo.etiqueta}
                  </span>
                )}

                <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-xl mx-auto mb-5 text-justify hyphens-auto">
                  {promo.descripcion}
                </p>

                {/* Tratamientos con precio, si la promoción los trae */}
                {promo.ofertas && promo.ofertas.length > 0 && (
                  <div className="max-w-xl sm:max-w-2xl mx-auto mb-5 space-y-3">
                    {promo.ofertas.map((oferta) => {
                      const esPrecioLargo =
                        oferta.precio.length > 15 || !/\d+\s*€/.test(oferta.precio);

                      if (esPrecioLargo) {
                        return (
                          <div
                            key={oferta.nombre}
                            className="rounded-xl border border-primary/25 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-3.5 sm:p-4 text-left shadow-sm"
                          >
                            <p className="text-sm sm:text-base font-semibold text-gray-800 leading-snug text-justify mb-2">
                              {oferta.nombre}
                            </p>
                            <div className="rounded-lg bg-primary/10 border border-primary/20 px-3.5 py-2 text-primary font-bold text-sm sm:text-base leading-snug">
                              ✨ {oferta.precio}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={oferta.nombre}
                          className="flex items-center justify-between gap-3 sm:gap-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 sm:py-3.5 text-left transition-colors hover:border-primary/40"
                        >
                          <span className="flex-1 min-w-0 text-sm sm:text-base font-medium text-gray-700 leading-snug text-left">
                            {oferta.nombre}
                          </span>
                          <span className="text-lg sm:text-xl font-bold text-primary shrink-0 whitespace-nowrap pl-2 sm:pl-3">
                            {oferta.precio}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* El aviso necesita su propio bloque: siendo inline-flex se
                    colocaba en la misma línea que el botón y se solapaban. */}
                {promo.aviso && (
                  <div className="mb-5 px-2">
                    <span className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-secondary text-center">
                      <FaRegClock className="shrink-0" />
                      <span>{promo.aviso}</span>
                    </span>
                  </div>
                )}

                <Link
                  href={promo.link}
                  className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:bg-primary/90 hover:shadow-xl"
                >
                  {promo.cta}
                  <FaArrowRight className="text-sm transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Indicadores */}
          {promociones.length > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {promociones.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setIndice(i)}
                  aria-label={`Ver promoción: ${p.titulo}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === indice
                      ? "w-8 bg-primary"
                      : "w-2 bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
        </div>
      )}
    </div>
  );
}
