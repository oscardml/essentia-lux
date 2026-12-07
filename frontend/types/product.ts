export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string | null;
  price_cents: number;
  currency: string;
  image_url: string | null;
  stock: number;
  active: boolean;
  created_at: string;
}

// Los nombres de producto vienen del proveedor en minúsculas ("melan recovery"),
// así que los presentamos capitalizados sin tener que tocar la base de datos.
export function formatProductName(name: string) {
  return name.replace(/(^|\s)\p{Ll}/gu, (c) => c.toUpperCase());
}

// Las categorías vienen en mayúsculas desde la base de datos ("CONTORNO OJOS").
// Para mostrarlas como etiqueta quedan mejor capitalizadas: "Contorno Ojos".
export function formatCategory(category: string) {
  return category
    .toLowerCase()
    .replace(/(^|\s)\p{Ll}/gu, (c) => c.toUpperCase());
}

export function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

export function safeDecodeSlug(rawSlug: string): string {
  try {
    return decodeURIComponent(rawSlug).trim();
  } catch {
    return rawSlug.trim();
  }
}

/**
 * Normaliza un slug de producto (minúsculas, sin acentos, sin símbolos como ®/™ ni espacios finales)
 * para construir URLs limpias y resolver productos aunque en Supabase existan slugs sucios.
 */
export function normalizeProductSlug(rawSlug: string): string {
  return safeDecodeSlug(rawSlug)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[®™©]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function getProductHref(slug: string): string {
  const cleanSlug = normalizeProductSlug(slug);
  return `/tienda/${cleanSlug || encodeURIComponent(slug.trim())}`;
}

export type DescriptionBlock =
  | { type: "heading"; label: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

export interface ParsedDescription {
  formatLabel: string | null;
  blocks: DescriptionBlock[];
}

/** Extrae el formato del envase (si consta) y estructura la descripción en bloques legibles. */
export function parseProductDescription(
  rawDescription: string | null
): ParsedDescription {
  if (!rawDescription || !rawDescription.trim()) {
    return { formatLabel: null, blocks: [] };
  }

  const formatMatch = rawDescription.match(
    /\b(\d+(?:[.,]\d+)?\s*(?:ml|g|mg|cápsulas|capsulas|ampollas|viales|unidades))\b/i
  );
  const formatLabel = formatMatch ? formatMatch[1] : null;

  const lines = rawDescription
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks: DescriptionBlock[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: "list", items: [...listBuffer] });
      listBuffer = [];
    }
  };

  for (const line of lines) {
    if (/^[•\-*]\s+/.test(line)) {
      listBuffer.push(line.replace(/^[•\-*]\s+/, "").trim());
      continue;
    }

    flushList();

    const colonMatch = line.match(
      /^([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñÑ\s/]{2,36}):\s+(.+)$/
    );
    if (colonMatch) {
      blocks.push({
        type: "heading",
        label: colonMatch[1].trim(),
        text: colonMatch[2].trim(),
      });
    } else {
      blocks.push({ type: "paragraph", text: line });
    }
  }

  flushList();

  return { formatLabel, blocks };
}
