import Link from "next/link";
import { FaArrowLeft, FaWhatsapp } from "react-icons/fa";

export default function ProductoNoEncontradoPage() {
  return (
    <div className="max-w-xl mx-auto py-14 px-4 text-center space-y-5">
      <div className="inline-flex items-center rounded-full border border-[#C59D5F]/40 bg-[#FAF6EF] px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#8F642B]">
        Catálogo dermocosmético
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
        Producto no encontrado o no disponible actualmente
      </h1>

      <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
        Es posible que el enlace haya cambiado o que este artículo ya no se encuentre publicado en nuestra tienda online. Puedes volver al catálogo completo o consultarnos directamente.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link
          href="/tienda"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-primary hover:bg-primary/90 transition-colors"
        >
          <FaArrowLeft className="text-xs" />
          Volver a la tienda
        </Link>

        <a
          href={`https://wa.me/34691589789?text=${encodeURIComponent(
            "¡Hola! Estoy buscando un producto dermocosmético en vuestra tienda y no logro verlo. ¿Me podéis ayudar?"
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#6A806C]/40 bg-white px-5 py-3 text-sm sm:text-base font-semibold text-[#4E6450] hover:bg-[#6A806C]/10 transition-colors"
        >
          <FaWhatsapp className="text-base" />
          Consultar por WhatsApp
        </a>
      </div>
    </div>
  );
}
