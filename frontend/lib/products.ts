import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { LOCAL_CATALOG_PREVIEW_PRODUCTS } from "@/config/local-catalog-preview";
import {
  normalizeProductSlug,
  safeDecodeSlug,
  type Product,
} from "@/types/product";

/**
 * Obtiene los productos activos del catálogo en Supabase y, únicamente en entorno local
 * de desarrollo (`NODE_ENV === "development"`), antepone las fichas locales pendientes
 * de inserción en base de datos para poder previsualizarlas en /tienda.
 */
export const getActiveProducts = cache(async (): Promise<Product[]> => {
  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .returns<Product[]>();

  if (error) {
    console.error("[tienda] error al leer productos de Supabase:", error);
  }

  const dbProducts = products ?? [];

  if (process.env.NODE_ENV !== "development") {
    return dbProducts;
  }

  const existingSlugs = new Set(
    dbProducts.map((p) => normalizeProductSlug(p.slug))
  );
  const devOnly = LOCAL_CATALOG_PREVIEW_PRODUCTS.filter(
    (p) => !existingSlugs.has(normalizeProductSlug(p.slug))
  );

  return [...devOnly, ...dbProducts];
});

/**
 * Resuelve un producto activo por slug con tolerancia a URLs codificadas (%C2%AE),
 * mayúsculas, espacios finales o símbolos especiales (®/™) en la base de datos.
 */
export const getProductBySlug = cache(
  async (rawSlug: string): Promise<Product | null> => {
    const decoded = safeDecodeSlug(rawSlug);
    const normalizedTarget = normalizeProductSlug(rawSlug);
    const activeProducts = await getActiveProducts();

    return (
      activeProducts.find(
        (p) =>
          p.slug === decoded ||
          p.slug.trim() === decoded ||
          normalizeProductSlug(p.slug) === normalizedTarget
      ) ?? null
    );
  }
);

/**
 * Devuelve hasta `limit` productos activos relacionados (priorizando la misma categoría).
 */
export const getRelatedProducts = cache(
  async (currentProduct: Product, limit = 4): Promise<Product[]> => {
    const allActive = await getActiveProducts();
    const candidates = allActive.filter((p) => p.id !== currentProduct.id);

    if (candidates.length === 0) {
      return [];
    }

    const currentCategory = currentProduct.category?.trim().toLowerCase();
    const sameCategory = currentCategory
      ? candidates.filter(
          (p) => p.category?.trim().toLowerCase() === currentCategory
        )
      : [];

    const others = candidates.filter(
      (p) => !sameCategory.some((sc) => sc.id === p.id)
    );

    return [...sameCategory, ...others].slice(0, limit);
  }
);
