"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { FaShoppingCart, FaCheck, FaSignInAlt } from "react-icons/fa";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import ProductQuickViewModal from "@/components/ProductQuickViewModal";
import type { Product } from "@/types/product";
import {
  formatPrice,
  formatProductName,
  formatCategory,
  getProductHref,
} from "@/types/product";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { user, loaded } = useAuth();
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const title = formatProductName(product.name);
  const productHref = getProductHref(product.slug);

  const handleComprar = () => {
    // Comprar exige cuenta: así el pedido queda asociado a un cliente
    // al que poder avisar del envío y gestionar seguimiento/desistimiento.
    if (!user) {
      router.push(`/login?redirectTo=${encodeURIComponent(productHref)}`);
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price_cents: product.price_cents,
      currency: product.currency,
      image_url: product.image_url,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="card-base card-hover group relative overflow-hidden"
      >
        <div className="p-4 sm:p-6 h-full flex flex-col relative">
          {/* Imagen del producto clicable hacia Ver detalles + botón rápido de Vista rápida */}
          <div className="relative w-full aspect-square mb-4 rounded-xl overflow-hidden bg-gray-50">
            <Link
              href={productHref}
              aria-label={`Ver detalles de ${title}`}
              className="block w-full h-full"
            >
              <motion.div
                className="relative w-full h-full"
                whileHover={{ scale: 1.08 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={title}
                    fill
                    className="object-contain p-3"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                    Sin imagen
                  </div>
                )}
              </motion.div>
            </Link>

            {/* Vista rápida sin abandonar /tienda */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              aria-label={`Vista rápida de ${title}`}
              title="Vista rápida"
              className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 hover:bg-primary text-gray-700 hover:text-white backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium shadow-sm transition-colors z-10 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Vista rápida</span>
            </button>

            {/* Badge de categoría */}
            {product.category && (
              <motion.div
                className="pointer-events-none absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, duration: 0.3, type: "spring" }}
              >
                <span className="text-[10px] sm:text-xs font-medium text-primary">
                  {formatCategory(product.category)}
                </span>
              </motion.div>
            )}

            {/* Efecto de brillo en hover */}
            <motion.div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"
              style={{ width: "200%" }}
            />
          </div>

          {/* Información del producto */}
          <div className="flex flex-col flex-1 space-y-3">
            <Link href={productHref} className="block">
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-primary group-hover:text-secondary transition-colors duration-300 line-clamp-2">
                {title}
              </h3>
            </Link>

            {product.description && (
              <p className="text-sm md:text-base text-textsecundario text-justify line-clamp-3">
                {product.description}
              </p>
            )}

            {/* Línea decorativa */}
            <motion.div
              className="w-12 h-1 bg-gradient-to-r from-secondary to-primary rounded-full group-hover:w-20 transition-all duration-300"
              initial={{ width: 0 }}
              animate={{ width: 48 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            />

            {/* Empuja el bloque de compra al fondo para que todas las tarjetas
                tengan los botones alineados aunque el texto varíe de largo. */}
            <div className="flex-1" />

            {/* Precio y acciones */}
            <div className="pt-3 border-t border-gray-200 space-y-3 mt-auto">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <motion.span
                    className="text-xl sm:text-2xl font-bold text-primary whitespace-nowrap"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                  >
                    {formatPrice(product.price_cents, product.currency)}
                  </motion.span>
                  <span className="text-[11px] text-gray-500">IVA incluido</span>
                </div>

                <Link
                  href={productHref}
                  className="btn-primary text-sm px-4 py-2 hover:shadow-lg whitespace-nowrap"
                >
                  Ver detalles
                </Link>
              </div>

              {/* Botón de compra */}
              <motion.button
                onClick={handleComprar}
                className="w-full font-semibold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm text-white hover:shadow-lg cursor-pointer"
                style={{ backgroundColor: added ? "#4B7F52" : "#6A806C" }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {added ? (
                  <>
                    <FaCheck className="text-base" />
                    Añadido al carrito
                  </>
                ) : loaded && !user ? (
                  <>
                    <FaSignInAlt className="text-base" />
                    Inicia sesión para comprar
                  </>
                ) : (
                  <>
                    <FaShoppingCart className="text-base" />
                    Comprar
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Barra inferior decorativa */}
        <motion.div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-secondary via-primary to-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
      </motion.div>

      <ProductQuickViewModal
        product={product}
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  );
}
