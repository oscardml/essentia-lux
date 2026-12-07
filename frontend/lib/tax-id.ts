/** Normaliza un NIF/NIE/CIF eliminando espacios y guiones en mayúsculas. */
export function normalizeNifCif(value: string): string {
  return value.trim().toUpperCase().replace(/[\s-]+/g, "");
}

/**
 * Valida un NIF, NIE, CIF o identificador fiscal europeo cuando el cliente decide aportarlo.
 * Como el campo es opcional, una cadena vacía se considera válida (`normalized: null`).
 */
export function validateOptionalNifCif(value: string): {
  valid: boolean;
  normalized: string | null;
  error?: string;
} {
  const normalized = normalizeNifCif(value);
  if (!normalized) {
    return { valid: true, normalized: null };
  }

  if (!/^[A-Z0-9]{7,15}$/.test(normalized) || !/\d{4,}/.test(normalized)) {
    return {
      valid: false,
      normalized: null,
      error:
        "Introduce un NIF, NIE o CIF válido (por ejemplo 12345678A o B12345678).",
    };
  }

  return { valid: true, normalized };
}
