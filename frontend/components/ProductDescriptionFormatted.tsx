import { FaWhatsapp } from "react-icons/fa";
import { parseProductDescription } from "@/types/product";

/**
 * Formatea la descripción del producto en bloques claros (formato detectado,
 * apartados etiquetados, listas con viñetas y párrafos) y muestra un respaldo útil si está vacía.
 */
export default function ProductDescriptionFormatted({
  productTitle,
  description,
  compact = false,
}: {
  productTitle: string;
  description: string | null;
  compact?: boolean;
}) {
  const { formatLabel, blocks } = parseProductDescription(description);

  if (blocks.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 space-y-2">
        <p className="leading-relaxed">
          Producto dermocosmético profesional seleccionado por la Dra. Diana Catalina Tenjo Marroquín para el cuidado domiciliario de la piel.
        </p>
        <a
          href={`https://wa.me/34691589789?text=${encodeURIComponent(
            `¡Hola! Me gustaría recibir más información sobre el producto "${productTitle}".`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <FaWhatsapp className="text-green-600" />
          Consultar composición y modo de empleo por WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {formatLabel && (
        <div className="inline-flex items-center rounded-full border border-[#6A806C]/30 bg-[#6A806C]/10 px-3 py-1 text-xs font-semibold text-[#4E6450]">
          Formato: {formatLabel}
        </div>
      )}

      <div
        className={`space-y-2.5 text-textsecundario leading-relaxed ${
          compact ? "text-sm" : "text-sm sm:text-base"
        }`}
      >
        {blocks.map((block, index) => {
          if (block.type === "heading") {
            return (
              <div
                key={index}
                className="rounded-xl border border-gray-100 bg-gray-50/70 p-3"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-secondary mb-1">
                  {block.label}
                </p>
                <p className="text-gray-700 leading-relaxed">{block.text}</p>
              </div>
            );
          }

          if (block.type === "list") {
            return (
              <ul key={index} className="space-y-1.5 pl-1">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-2 text-gray-700">
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          }

          return (
            <p key={index} className="text-justify leading-relaxed">
              {block.text}
            </p>
          );
        })}
      </div>
    </div>
  );
}
