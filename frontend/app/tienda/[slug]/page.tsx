import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft } from "react-icons/fa";
import AddToCartButton from "@/components/AddToCartButton";
import ProductCard from "@/components/ProductCard";
import ProductDescriptionFormatted from "@/components/ProductDescriptionFormatted";
import ProductTrustHighlights from "@/components/ProductTrustHighlights";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import {
  formatCategory,
  formatPrice,
  formatProductName,
  getProductHref,
} from "@/types/product";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Producto no encontrado" };
  }

  return {
    title: formatProductName(product.name),
    description:
      product.description?.slice(0, 155) ??
      `${formatProductName(product.name)} disponible en la tienda dermocosmética de Essentia Lux.`,
    alternates: {
      canonical: `https://www.essluxam.com${getProductHref(product.slug)}`,
    },
  };
}

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const title = formatProductName(product.name);
  const relatedProducts = await getRelatedProducts(product, 4);

  return (
    <div className="max-w-6xl mx-auto pt-4">
      <Link
        href="/tienda"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary transition-colors duration-300 mb-6"
      >
        <FaArrowLeft className="text-xs" />
        Volver a la tienda
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
        {/* Imagen */}
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 shadow-lg">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={title}
              fill
              priority
              className="object-contain p-6"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
              Sin imagen
            </div>
          )}
        </div>

        {/* Información completa del producto */}
        <div className="flex flex-col">
          {product.category && (
            <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full self-start mb-3">
              {formatCategory(product.category)}
            </span>
          )}

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary leading-tight">
            {title}
          </h1>

          <div className="mt-4 flex items-baseline gap-2.5">
            <p className="text-2xl sm:text-3xl font-bold text-primary">
              {formatPrice(product.price_cents, product.currency)}
            </p>
            <span className="text-xs sm:text-sm font-medium text-gray-500">
              IVA incluido
            </span>
          </div>

          <div className="w-16 h-1 bg-gradient-to-r from-secondary to-primary rounded-full my-6" />

          <ProductDescriptionFormatted
            productTitle={title}
            description={product.description}
          />

          <div className="mt-8 space-y-5">
            <AddToCartButton product={product} />
            <ProductTrustHighlights />
          </div>
        </div>
      </div>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-gray-200">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-secondary">
                También te puede interesar
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Complementa tu rutina dermocosmética con estas recomendaciones.
              </p>
            </div>
            <Link
              href="/tienda"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Ver todo el catálogo →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}

      <div className="h-12 sm:h-16" />
    </div>
  );
}
