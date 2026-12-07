"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaSignInAlt, FaWhatsapp } from "react-icons/fa";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import {
  formatProductName,
  getProductHref,
  type Product,
} from "@/types/product";

export default function AddToCartButton({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { user, loaded } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const title = formatProductName(product.name);
  const productHref = getProductHref(product.slug);

  const irALogin = () =>
    router.push(`/login?redirectTo=${encodeURIComponent(productHref)}`);

  const handleClick = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price_cents: product.price_cents,
        currency: product.currency,
        image_url: product.image_url,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const whatsappConsultHref = `https://wa.me/34691589789?text=${encodeURIComponent(
    `¡Hola! Tengo una consulta sobre el producto "${title}" antes de comprarlo.`
  )}`;

  // Comprar exige cuenta: así el pedido queda asociado a un usuario para
  // recibir seguimiento de envío, facturas y ejercer desistimiento online.
  if (loaded && !user) {
    return (
      <div className="flex flex-col gap-3">
        <button
          onClick={irALogin}
          className="w-full bg-gradient-to-r from-[#6A806C] to-[#AF7E44] text-white py-4 px-8 rounded-xl font-semibold text-base sm:text-lg hover:opacity-90 transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.99] shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <FaSignInAlt />
          Inicia sesión para comprar
        </button>
        <p className="text-center text-xs sm:text-sm text-gray-500">
          Con tu cuenta puedes finalizar la compra, ver tus pedidos y gestionar envíos o desistimientos.
        </p>
        <a
          href={whatsappConsultHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#4E6450] hover:text-primary transition-colors pt-1"
        >
          <FaWhatsapp className="text-green-600 text-base shrink-0" />
          ¿Dudas sobre si encaja con tu piel? Consúltanos por WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Selector de unidades */}
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-2.5">
        <span className="text-sm font-semibold text-gray-700">Cantidad</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Reducir cantidad"
            className="w-8 h-8 rounded-full border border-gray-300 bg-white text-gray-700 font-bold hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            −
          </button>
          <span
            className="w-6 text-center font-bold text-gray-900"
            aria-live="polite"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            disabled={quantity >= 20}
            aria-label="Aumentar cantidad"
            className="w-8 h-8 rounded-full border border-gray-300 bg-white text-gray-700 font-bold hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleClick}
        className="w-full bg-gradient-to-r from-[#6A806C] to-[#AF7E44] text-white py-4 px-8 rounded-xl font-semibold text-base sm:text-lg hover:opacity-90 transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.99] shadow-lg cursor-pointer"
      >
        {added
          ? "Añadido ✓"
          : quantity > 1
          ? `Añadir ${quantity} unidades al carrito`
          : "Añadir al carrito"}
      </button>

      <button
        type="button"
        onClick={() => {
          handleClick();
          router.push("/carrito");
        }}
        className="w-full border-2 border-[#AF7E44] text-[#AF7E44] py-3 px-8 rounded-xl font-semibold hover:bg-[#AF7E44]/10 transition-all duration-200 cursor-pointer"
      >
        Comprar ahora
      </button>

      <a
        href={whatsappConsultHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#4E6450] hover:text-primary transition-colors pt-1"
      >
        <FaWhatsapp className="text-green-600 text-base shrink-0" />
        ¿Dudas sobre si encaja con tu piel? Consúltanos por WhatsApp
      </a>
    </div>
  );
}
