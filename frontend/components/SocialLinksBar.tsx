"use client";

import { socialNetworks } from "@/data";

/**
 * Barra compacta de redes sociales ("Síguenos") pensada para situarse
 * a la izquierda de la zona de acceso de clientes en la cabecera superior.
 */
export default function SocialLinksBar({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div className={`flex items-center ${compact ? "gap-1.5" : "gap-2 xl:gap-2.5"}`}>
      <span className="text-[11px] xl:text-xs font-semibold tracking-wide text-gray-500 whitespace-nowrap">
        Síguenos
      </span>
      <div className={`flex items-center ${compact ? "gap-1" : "gap-1.5"}`}>
        {socialNetworks.map(({ id, name, logo, src, isImageBadge }) => (
          <a
            key={id}
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isImageBadge ? name : `Visítanos en ${name}`}
            title={name}
            className={
              isImageBadge
                ? compact
                  ? "h-7 w-[64px] px-1.5 flex items-center justify-center rounded-full bg-[#F7F3EB] border border-[#C59D5F]/35 hover:border-primary/50 transition-all duration-300 shadow-sm overflow-hidden shrink-0"
                  : "h-8 xl:h-9 w-[72px] xl:w-[82px] px-1.5 flex items-center justify-center rounded-full bg-[#F7F3EB] border border-[#C59D5F]/35 hover:border-primary/50 hover:scale-105 transition-all duration-300 shadow-sm overflow-hidden shrink-0"
                : compact
                ? "w-7 h-7 flex items-center justify-center rounded-full bg-white border border-gray-200/80 text-gray-600 hover:text-primary hover:border-primary/40 transition-all duration-300 shadow-sm shrink-0"
                : "w-8 h-8 xl:w-9 xl:h-9 flex items-center justify-center rounded-full bg-white/80 border border-gray-200/80 text-gray-600 hover:text-primary hover:border-primary/40 hover:scale-105 transition-all duration-300 shadow-sm shrink-0"
            }
          >
            <span
              className={
                isImageBadge
                  ? "flex items-center justify-center h-full w-full"
                  : compact
                  ? "flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5"
                  : "flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4"
              }
            >
              {logo}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
