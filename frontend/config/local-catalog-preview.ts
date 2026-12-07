import type { Product } from "@/types/product";

/**
 * Productos preparados para previsualización EXCLUSIVAMENTE en entorno local de desarrollo (`NODE_ENV === "development"`).
 * En producción (`NODE_ENV === "production"`), el catálogo y el checkout leen únicamente de Supabase (`public.products`).
 * Si alguno ya existe en Supabase por slug, prevalece automáticamente el registro real de base de datos.
 */
export const LOCAL_CATALOG_PREVIEW_PRODUCTS: Product[] = [
  {
    id: "local-preview-q1-serum-peptide-lift",
    slug: "q1-serum-peptide-lift",
    name: "q1 serum peptide lift",
    category: "SERUM",
    price_cents: 5000,
    currency: "eur",
    image_url: "/NAQUA Q1 SERUM.png",
    stock: 10,
    active: true,
    created_at: "2026-12-07T17:15:00Z",
    description:
      "Q1 Serum Peptide Lift (15 ml)\nSérum concentrado de efecto lifting formulado con Hydro-Light (88%), niacinamida (5%), biopolímeros vegetales tensores, Palmitoyl Tetrapéptido-7, ácido hialurónico de bajo peso molecular y pantenol. Redefine, reafirma y tensa la piel, potenciando la síntesis de colágeno para aportar firmeza, elasticidad e hidratación profunda en pieles maduras o con signos de flacidez. Aplicar 2-3 gotas mañana y/o noche en rostro, cuello y escote.",
  },
  {
    id: "local-preview-age-element-firming-cream",
    slug: "age-element-firming-cream",
    name: "age element® firming cream",
    category: "CREMA",
    price_cents: 8200,
    currency: "eur",
    image_url: "/age_element_firming_cream.jpg",
    stock: 10,
    active: true,
    created_at: "2026-12-07T17:14:00Z",
    description:
      "Age Element® Firming cream (50 ml)\nCrema facial reafirmante indicada para el tratamiento de la flacidez en rostro, cuello y escote en todo tipo de pieles. Su fórmula con [meso]epigen system™, extracto de lupino, lipopéptido kyotorfina y péptidos tensores incrementa los niveles de colágeno y elastina, aportando tersura, elasticidad y ayudando a redefinir el óvalo facial. Aplicar mañana y noche sobre la piel limpia y seca.",
  },
  {
    id: "local-preview-q12-exoretinal-skin-tone-plus",
    slug: "q12-exoretinal-skin-tone-plus",
    name: "q12+ exoRetinal skin tone plus",
    category: "CREMA",
    price_cents: 12900,
    currency: "eur",
    image_url: "/Naqua-Q12.jpg",
    stock: 10,
    active: true,
    created_at: "2026-12-07T17:13:00Z",
    description:
      "Q12+ ExoRetinal Skin Tone Plus (50 ml)\nEmulsión antiedad con acción despigmentante formulada con retinol y retinal, indicada para pieles con manchas, tono apagado o irregular, melasma o hiperpigmentación postinflamatoria. Ayuda a difuminar manchas, iluminar la piel, suavizar arrugas, reafirmar y prevenir los signos de la edad. Aplicar solo por la noche en rostro, cuello y escote de forma progresiva y usar protección solar durante el día.",
  },
];
