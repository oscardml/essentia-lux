"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AuthNavItem from "@/components/AuthNavItem";
import CartNavItem from "@/components/CartNavItem";
import SocialLinksBar from "@/components/SocialLinksBar";
import { STORE_ENABLED } from "@/config/features";

const fadeIn = (position: "right" | "bottom") => {
  return {
    hidden: {
      y: position === "bottom" ? 80 : 0,
      x: position === "right" ? 80 : 0,
      opacity: 0,
    },
    visible: {
      y: 0,
      x: 0,
      opacity: 1,
      transition: {
        type: "tween",
        duration: 1.2,
        delay: 0.3,
        ease: [0.25, 0.25, 0.25, 0.75],
      },
    },
  };
};

const Header = () => {
  const pathname = usePathname();
  const [viewportWidth, setViewportWidth] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const updateViewport = () => {
      setViewportWidth(window.innerWidth);
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  if (!mounted) return null;

  const isPhone = viewportWidth < 768;
  const isCompactHeader = viewportWidth < 1024;

  // Para móvil y tablet (< 1024px): Header fijo SIN AnimatePresence - SIEMPRE VISIBLE
  if (isCompactHeader) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          width: "100%",
          zIndex: 9999,
          transform: "translate3d(0, 0, 0)",
          WebkitTransform: "translate3d(0, 0, 0)",
        }}
      >
        <header
          style={{
            position: "relative",
            width: "100%",
            backgroundColor: "rgba(249, 250, 251, 0.98)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(229, 231, 235, 0.8)",
            boxShadow: "0 4px 20px -4px rgba(31, 41, 55, 0.1)",
          }}
        >
          <div className="w-full px-3 sm:px-5 py-2.5 sm:py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
              {/* Logo responsivo */}
              <Link
                href="/"
                className="flex-shrink-0 flex items-center gap-2 sm:gap-3 no-underline"
              >
                <div className="relative">
                  <Image
                    src="/icono.png"
                    alt="Icono Essentia Lux"
                    width={50}
                    height={50}
                    className="w-10 h-10 sm:w-12 sm:h-12 object-contain transition-transform duration-300"
                    priority={true}
                    quality={90}
                    sizes="50px"
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-primary font-bold text-base sm:text-xl leading-tight tracking-tight whitespace-nowrap">
                    Essentia Lux
                  </span>
                  <span className="text-secondary font-medium text-[11px] sm:text-sm leading-tight whitespace-nowrap">
                    Aesthetic Medicine
                  </span>
                </div>
              </Link>

              {/* Tablet (>= 768px): Síguenos justo a la izquierda de Acceso clientes */}
              <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
                {!isPhone && (
                  <>
                    <SocialLinksBar compact />
                    {STORE_ENABLED && (
                      <div className="h-5 w-px bg-gray-200 shrink-0" aria-hidden="true" />
                    )}
                  </>
                )}
                {STORE_ENABLED && <CartNavItem />}
                {STORE_ENABLED && <AuthNavItem />}
              </div>
            </div>
          </div>

          {/* Móvil (< 768px): franja inferior compacta con "Síguenos" alineada a la derecha sin romper el ancho */}
          {isPhone && (
            <div className="w-full border-t border-gray-200/70 bg-[#FAF6EF]/65 px-3 py-1.5">
              <div className="max-w-7xl mx-auto flex items-center justify-end">
                <SocialLinksBar compact />
              </div>
            </div>
          )}
        </header>
      </div>
    );
  }

  // Para desktop (>= 1024px): Header con animación y bloque Síguenos justo a la izquierda del acceso clientes
  return (
    <AnimatePresence mode="wait">
      <motion.header
        key={pathname}
        variants={fadeIn("bottom")}
        initial="hidden"
        animate="visible"
        exit="hidden"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          backgroundColor: "rgba(249, 250, 251, 0.98)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(229, 231, 235, 0.8)",
          boxShadow: "0 4px 20px -4px rgba(31, 41, 55, 0.1)",
        }}
      >
        <div className="w-full py-3 xl:py-4 px-6 xl:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0 flex items-center gap-3 group">
              <div className="relative">
                <Image
                  src="/icono.png"
                  alt="Icono Essentia Lux"
                  width={70}
                  height={70}
                  className="w-14 h-14 xl:w-16 xl:h-16 object-contain transition-transform duration-300 group-hover:scale-105"
                  priority={true}
                  quality={90}
                  sizes="70px"
                />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-primary font-bold text-2xl xl:text-4xl leading-tight tracking-tight transition-colors duration-300 group-hover:text-primary/80 whitespace-nowrap">
                  Essentia Lux
                </span>
                <span className="text-secondary font-medium text-sm xl:text-lg leading-tight transition-colors duration-300 group-hover:text-secondary/80 whitespace-nowrap">
                  Aesthetic Medicine
                </span>
              </div>
            </Link>

            {/* Redes sociales ("Síguenos") a la izquierda de carrito y Acceso clientes */}
            <div className="flex items-center justify-end gap-2.5 xl:gap-4 shrink-0">
              <SocialLinksBar />
              {STORE_ENABLED && (
                <div className="h-6 w-px bg-gray-200 shrink-0" aria-hidden="true" />
              )}
              <div className="flex items-center gap-1.5">
                {STORE_ENABLED && <CartNavItem />}
                {STORE_ENABLED && <AuthNavItem />}
              </div>
            </div>
          </div>
        </div>
      </motion.header>
    </AnimatePresence>
  );
};

export default Header;
