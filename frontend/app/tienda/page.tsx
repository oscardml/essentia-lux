import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TiendaGrid from "@/components/TiendaGrid";
import type { Product } from "@/types/product";

export const metadata = {
  title: "Tienda",
  description:
    "Tienda en línea exclusiva de productos dermocosméticos profesionales. Envío gratuito en Santander y pueblos cercanos (~20 km) y 10 € al resto de España (despacho en 24-48 h hábiles).",
  alternates: {
    canonical: "https://www.essluxam.com/tienda",
  },
};

export const revalidate = 60;

export default async function TiendaPage() {
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .returns<Product[]>();

  // Sin esto, un fallo de esquema o de RLS se ve igual que "no hay
  // productos" y es muy difícil de diagnosticar desde fuera.
  if (error) {
    console.error("[tienda] error al leer productos de Supabase:", error);
  }

  return (
    <div className="pt-4">
      <div className="text-center mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-4 text-secondary">
          Nuestra Tienda
        </h1>
        <p className="text-primary font-medium text-base sm:text-lg md:text-xl">
          ✨ Productos de alta calidad para el cuidado diario de la piel ✨
        </p>
        <p className="text-gray-600 text-sm sm:text-base mt-2">
          Tienda en línea exclusiva de productos dermocosméticos profesionales (precios con IVA incluido). Envío gratuito en Santander y pueblos cercanos (~20 km) y 10 € en el resto de España, despachado en 24–48 horas hábiles con seguimiento.
        </p>
      </div>

      <TiendaGrid products={products ?? []} />

      <div className="mt-10 text-center text-xs sm:text-sm text-gray-500 space-x-1">
        <span>Consulta nuestras</span>
        <Link
          href="/condiciones-venta"
          className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
        >
          Condiciones Generales de Contratación
        </Link>
        <span>(envíos, garantía legal de 3 años),</span>
        <Link
          href="/desistimiento"
          className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
        >
          Desistimiento (14 días)
        </Link>
        <span>y</span>
        <Link
          href="/reclamaciones"
          className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
        >
          Hojas de reclamaciones a distancia
        </Link>
        <span>.</span>
      </div>

      <div className="h-12 sm:h-16" />
    </div>
  );
}
