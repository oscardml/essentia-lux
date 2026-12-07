/**
 * Configuración centralizada de gastos de envío y zonas de entrega en España.
 * Se comparte entre el carrito (previsualización) y `/api/checkout` (cálculo definitivo en servidor).
 */

export const STANDARD_SHIPPING_CENTS = 1000; // 10,00 €
export const AUTO_WITHDRAWAL_DAYS = 21;

export function isOrderWithinAutoWithdrawalWindow(
  createdAtIso: string,
  nowMs = Date.now()
): boolean {
  return (
    nowMs - new Date(createdAtIso).getTime() <=
    AUTO_WITHDRAWAL_DAYS * 24 * 60 * 60 * 1000
  );
}

export interface FreeShippingMunicipality {
  name: string;
  localities: string;
  postalCodes: string[];
}

/**
 * Municipios de Santander y entorno aproximado de 20 km con envío gratuito (0 €).
 */
export const FREE_SHIPPING_MUNICIPALITIES: FreeShippingMunicipality[] = [
  {
    name: "Santander",
    localities: "Santander capital, Cueto, Monte, Peñacastillo, San Román",
    postalCodes: [
      "39001",
      "39002",
      "39003",
      "39004",
      "39005",
      "39006",
      "39007",
      "39008",
      "39009",
      "39010",
      "39011",
      "39012",
      "39070",
      "39071",
      "39080",
    ],
  },
  {
    name: "Santa Cruz de Bezana",
    localities: "Bezana, Soto de la Marina, Mompía, Maoño, Prezanes, Sancibrián",
    postalCodes: ["39100", "39108", "39109", "39110"],
  },
  {
    name: "Camargo",
    localities: "Maliaño, Muriedas, Cacicedo, Escobedo, Herrera, Igollo, Revilla",
    postalCodes: ["39600", "39608", "39609"],
  },
  {
    name: "El Astillero",
    localities: "El Astillero y Guarnizo",
    postalCodes: ["39610", "39611", "39613"],
  },
  {
    name: "Piélagos",
    localities: "Liencres, Boo, Mortera, Arce, Oruña, Renedo, Vioño, Zurita",
    postalCodes: ["39120", "39470", "39477", "39478", "39479", "39612"],
  },
  {
    name: "Villaescusa",
    localities: "La Concha, Liaño, Obregón, Villanueva",
    postalCodes: ["39690", "39692"],
  },
  {
    name: "Medio Cudeyo",
    localities: "Solares, Valdecilla, Heras, Sobremazas",
    postalCodes: ["39619", "39710", "39718", "39724"],
  },
  {
    name: "Marina de Cudeyo",
    localities: "Pedreña, Pontejos, Rubayo, Elechas, Gajano",
    postalCodes: ["39130", "39719", "39725", "39792"],
  },
  {
    name: "Miengo",
    localities: "Miengo, Mogro, Cuchía, Cudón, Gornazo",
    postalCodes: ["39310", "39312", "39318"],
  },
  {
    name: "Ribamontán al Mar",
    localities: "Somo, Loredo, Galizano, Langre, Carriazo, Suesa",
    postalCodes: ["39140", "39150", "39160"],
  },
  {
    name: "Penagos, Entrambasaguas, Ribamontán al Monte y Polanco",
    localities: "Pámanes, Penagos, Hoznayo, Entrambasaguas y Polanco",
    postalCodes: ["39313", "39627", "39715", "39794"],
  },
];

export const FREE_SHIPPING_POSTAL_CODES = new Set(
  FREE_SHIPPING_MUNICIPALITIES.flatMap((m) => m.postalCodes)
);

const SPANISH_POSTAL_CODE_REGEX = /^(?:0[1-9]|[1-4]\d|5[0-2])\d{3}$/;

export function normalizePostalCode(value: string): string {
  return value.replace(/\s+/g, "").trim();
}

export function isValidSpanishPostalCode(postalCode: string): boolean {
  return SPANISH_POSTAL_CODE_REGEX.test(normalizePostalCode(postalCode));
}

export function isFreeShippingPostalCode(postalCode: string): boolean {
  const clean = normalizePostalCode(postalCode);
  return isValidSpanishPostalCode(clean) && FREE_SHIPPING_POSTAL_CODES.has(clean);
}

export interface ShippingCalculation {
  valid: boolean;
  postalCode: string;
  isFreeLocal: boolean;
  shippingCents: number;
  zoneLabel: string;
  deliveryNotice: string;
}

/** Calcula tarifa y plazo de envío a partir del código postal español introducido. */
export function calculateShippingDetails(rawPostalCode: string): ShippingCalculation {
  const postalCode = normalizePostalCode(rawPostalCode);
  if (!isValidSpanishPostalCode(postalCode)) {
    return {
      valid: false,
      postalCode,
      isFreeLocal: false,
      shippingCents: 0,
      zoneLabel: "Introduce un código postal español válido (5 dígitos)",
      deliveryNotice:
        "Envío gratuito en Santander y municipios cercanos (~20 km); 10,00 € en el resto de España.",
    };
  }

  const isFreeLocal = FREE_SHIPPING_POSTAL_CODES.has(postalCode);

  if (isFreeLocal) {
    return {
      valid: true,
      postalCode,
      isFreeLocal: true,
      shippingCents: 0,
      zoneLabel: "Envío gratuito · Santander y pueblos cercanos (≤ 20 km)",
      deliveryNotice:
        "Envío y entrega en 24–48 horas hábiles desde la solicitud, con seguimiento y notificación de la entrega.",
    };
  }

  return {
    valid: true,
    postalCode,
    isFreeLocal: false,
    shippingCents: STANDARD_SHIPPING_CENTS,
    zoneLabel: "Envío estándar · Resto de España",
    deliveryNotice:
      "Envío en las primeras 24–48 horas hábiles desde la solicitud; entrega según plazos de la empresa de mensajería, con seguimiento y notificación de la entrega.",
  };
}
