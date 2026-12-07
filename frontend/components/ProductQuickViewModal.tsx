"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import AddToCartButton from "@/components/AddToCartButton";
import ProductDescriptionFormatted from "@/components/ProductDescriptionFormatted";
import ProductTrustHighlights from "@/components/ProductTrustHighlights";
import {
  formatCategory,
  formatPrice,
  formatProductName,
  getProductHref,
  type Product,
} from "@/types/product";

export default function ProductQuickViewModal({
  product,
  isOpen,
  onClose,
}: {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const title = formatProductName(product.name);
  const productHref = getProductHref(product.slug);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`quickview-title-${product.id}`}
      className="fixed inset-0 z-[99996] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white border border-[#C59D5F]/35 shadow-2xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista rápida"
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-gray-200 bg-white text-gray-600 hover:text-primary hover:border-primary/40 flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start">
          {/* Imagen */}
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={title}
                fill
                className="object-contain p-5"
                sizes="(max-width: 768px) 90vw, 40vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                Sin imagen
              </div>
            )}
          </div>

          {/* Información */}
          <div className="flex flex-col space-y-4">
            {product.category && (
              <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full self-start">
                {formatCategory(product.category)}
              </span>
            )}

            <h2
              id={`quickview-title-${product.id}`}
              className="text-xl sm:text-2xl font-bold text-secondary leading-snug pr-8"
            >
              {title}
            </h2>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-primary">
                {formatPrice(product.price_cents, product.currency)}
              </span>
              <span className="text-xs font-medium text-gray-500">
                IVA incluido
              </span>
            </div>

            <ProductDescriptionFormatted
              productTitle={title}
              description={product.description}
              compact
            />

            <AddToCartButton product={product} />

            <ProductTrustHighlights compact />

            <Link
              href={productHref}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors pt-1"
            >
              <span>Abrir página completa del producto</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
