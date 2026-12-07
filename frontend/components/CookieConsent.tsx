"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

export const GA_MEASUREMENT_ID = "G-NQ2FFYDLSW";
export const COOKIE_CONSENT_STORAGE_KEY = "essentia-cookie-consent-v1";
export const OPEN_COOKIE_SETTINGS_EVENT = "essentia:open-cookie-settings";

// Vigencia máxima recomendada por la AEPD: 24 meses.
const CONSENT_TTL_MS = 730 * 24 * 60 * 60 * 1000;

interface CookieConsentState {
  necessary: true;
  analytics: boolean;
  updatedAt: string;
  expiresAt: number;
}

function clearGoogleAnalyticsCookies() {
  if (typeof document === "undefined") return;

  const cookieNames = document.cookie
    .split(";")
    .map((c) => c.trim().split("=")[0])
    .filter((name) => name === "_ga" || name === "_gid" || name.startsWith("_ga_"));

  const hostParts = window.location.hostname.split(".");
  const domainCandidates = [undefined, window.location.hostname];
  if (hostParts.length >= 2) {
    domainCandidates.push(`.${hostParts.slice(-2).join(".")}`);
  }

  for (const name of cookieNames) {
    for (const domain of domainCandidates) {
      const domainAttr = domain ? `; domain=${domain}` : "";
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`;
    }
  }
}

function setAnalyticsDisabledFlag(disabled: boolean) {
  if (typeof window === "undefined") return;
  (window as unknown as Record<string, boolean>)[
    `ga-disable-${GA_MEASUREMENT_ID}`
  ] = disabled;
}

/**
 * Gestor de consentimiento de cookies conforme a la Guía AEPD (2024) y art. 22.2 LSSI-CE:
 * bloquea Google Analytics hasta aceptación explícita y ofrece "Rechazar todas" al mismo nivel que "Aceptar todas".
 */
export default function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [savedConsent, setSavedConsent] = useState<CookieConsentState | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);

  useEffect(() => {
    setMounted(true);

    try {
      const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CookieConsentState;
        if (
          typeof parsed?.analytics === "boolean" &&
          typeof parsed?.expiresAt === "number" &&
          parsed.expiresAt > Date.now()
        ) {
          setSavedConsent(parsed);
          setAnalyticsDraft(parsed.analytics);
          setAnalyticsDisabledFlag(!parsed.analytics);
          if (!parsed.analytics) {
            clearGoogleAnalyticsCookies();
          }
          return;
        }
      }
    } catch {
      // Si el almacenamiento está corrupto o bloqueado, volvemos a pedir consentimiento.
    }

    setAnalyticsDisabledFlag(true);
    setBannerVisible(true);
  }, []);

  useEffect(() => {
    const handleOpenSettings = () => {
      setAnalyticsDraft(savedConsent?.analytics ?? false);
      setConfigOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, [savedConsent]);

  const persistChoice = (analytics: boolean) => {
    const nextState: CookieConsentState = {
      necessary: true,
      analytics,
      updatedAt: new Date().toISOString(),
      expiresAt: Date.now() + CONSENT_TTL_MS,
    };

    try {
      window.localStorage.setItem(
        COOKIE_CONSENT_STORAGE_KEY,
        JSON.stringify(nextState)
      );
    } catch {
      // Ignoramos fallos de cuota/navegación privada manteniendo el estado en memoria.
    }

    setAnalyticsDisabledFlag(!analytics);
    if (!analytics) {
      clearGoogleAnalyticsCookies();
    }

    setSavedConsent(nextState);
    setAnalyticsDraft(analytics);
    setBannerVisible(false);
    setConfigOpen(false);
  };

  const analyticsAllowed = Boolean(mounted && savedConsent?.analytics);

  return (
    <>
      {analyticsAllowed && (
        <>
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          />
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });
              `,
            }}
          />
        </>
      )}

      {/* Primera capa AEPD: aceptar y rechazar con idéntico peso visual, más configurar */}
      {mounted && bannerVisible && !configOpen && (
        <aside
          aria-label="Aviso de consentimiento de cookies"
          className="fixed bottom-3 inset-x-3 sm:bottom-5 sm:inset-x-6 z-[99990] flex justify-center"
        >
          <div className="w-full max-w-4xl rounded-2xl border border-[#C59D5F]/45 bg-white/95 backdrop-blur-md shadow-[0_20px_60px_-15px_rgba(0,0,0,0.22)] p-4 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
              <div className="flex-1 text-xs sm:text-sm text-gray-700 leading-relaxed space-y-1.5">
                <p className="font-bold text-gray-900 flex items-center gap-2 text-sm sm:text-base">
                  <Cookie className="w-4 h-4 text-[#AF7E44] shrink-0" aria-hidden="true" />
                  <span>Uso de cookies en Essentia Lux</span>
                </p>
                <p>
                  Utilizamos cookies técnicas necesarias para el funcionamiento de la web, tu sesión y tu carrito, y cookies analíticas propias o de terceros (<strong>Google Analytics</strong>) para medir la audiencia de forma estadística. Puedes{" "}
                  <strong>aceptar todas</strong>, <strong>rechazar todas</strong> las no esenciales o{" "}
                  <strong>configurar</strong> tus preferencias en cualquier momento desde el pie de página. Más información en la{" "}
                  <Link
                    href="/politica-cookies"
                    className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                  >
                    Política de Cookies
                  </Link>{" "}
                  y{" "}
                  <Link
                    href="/politica-privacidad"
                    className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                  >
                    Política de Privacidad
                  </Link>
                  .
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:flex-row gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => persistChoice(true)}
                  className="px-4 py-2.5 rounded-xl border border-transparent bg-[#6A806C] hover:bg-[#5a6f5c] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer text-center min-w-[132px]"
                >
                  Aceptar todas
                </button>
                <button
                  type="button"
                  onClick={() => persistChoice(false)}
                  className="px-4 py-2.5 rounded-xl border border-transparent bg-[#6A806C] hover:bg-[#5a6f5c] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer text-center min-w-[132px]"
                >
                  Rechazar todas
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnalyticsDraft(savedConsent?.analytics ?? false);
                    setConfigOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-transparent bg-[#AF7E44] hover:bg-[#996c38] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer min-w-[132px]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                  <span>Configurar</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Segunda capa: panel de configuración granular */}
      {mounted && configOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-config-title"
          className="fixed inset-0 z-[99995] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#C59D5F]/40 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-[#FAF6EF] border-b border-[#C59D5F]/25">
              <h2
                id="cookie-config-title"
                className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2"
              >
                <ShieldCheck className="w-5 h-5 text-[#6A806C]" aria-hidden="true" />
                <span>Configuración de cookies</span>
              </h2>
              {savedConsent && (
                <button
                  type="button"
                  onClick={() => setConfigOpen(false)}
                  aria-label="Cerrar panel de cookies"
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-white hover:text-gray-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-5 space-y-4 text-sm text-gray-700">
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Gestiona tus preferencias de privacidad conforme al art. 22.2 de la LSSI-CE y los criterios de la AEPD. Puedes modificar o retirar tu consentimiento en cualquier momento.
              </p>

              {/* Categoría técnica */}
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">Cookies técnicas y necesarias</p>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Imprescindibles para la navegación segura, el carrito de compra, la sesión de usuario y guardar esta preferencia.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#6A806C]/15 px-2.5 py-1 text-[11px] font-semibold text-[#4E6450]">
                  Siempre activas
                </span>
              </div>

              {/* Categoría analítica (desmarcada por defecto) */}
              <div className="rounded-xl border border-[#C59D5F]/35 bg-[#FCFBF8] p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">
                    Cookies analíticas (Google Analytics)
                  </p>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Nos permiten analizar de forma estadística el tráfico del sitio web (Google Analytics {GA_MEASUREMENT_ID}). No se cargan sin tu consentimiento expreso.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={analyticsDraft}
                  aria-label="Activar o desactivar cookies analíticas"
                  onClick={() => setAnalyticsDraft((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    analyticsDraft ? "bg-[#6A806C]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      analyticsDraft ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => persistChoice(false)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#6A806C] hover:bg-[#5a6f5c] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  Rechazar todas
                </button>
                <button
                  type="button"
                  onClick={() => persistChoice(analyticsDraft)}
                  className="px-3.5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => persistChoice(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#6A806C] hover:bg-[#5a6f5c] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  Aceptar todas
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
