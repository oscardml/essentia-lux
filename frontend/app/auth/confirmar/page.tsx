"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  getDefaultAuthNextPath,
  isValidEmailOtpType,
  sanitizeAuthNextPath,
} from "@/lib/auth-redirect";

export default function ConfirmarAccesoPage() {
  return (
    <Suspense>
      <ConfirmarAccesoCard />
    </Suspense>
  );
}

function ConfirmarAccesoCard() {
  const searchParams = useSearchParams();
  const tokenHash = searchParams.get("token_hash")?.trim() ?? "";
  const rawType = searchParams.get("type");
  const validType = isValidEmailOtpType(rawType) ? rawType : null;
  const nextPath = sanitizeAuthNextPath(
    searchParams.get("next"),
    getDefaultAuthNextPath(validType)
  );
  const isRecovery =
    validType === "recovery" || nextPath.startsWith("/restablecer-contrasena");

  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(
    !tokenHash || !validType
      ? "El enlace de verificación está incompleto o no es válido."
      : null
  );

  const handleConfirm = async () => {
    if (loading || redirecting || !tokenHash || !validType) return;

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          tokenHash,
          type: validType,
          next: nextPath,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };

      if (!res.ok || !data.ok) {
        setError(
          data.error ||
            "No pudimos validar este enlace. Solicita uno nuevo e inténtalo de nuevo."
        );
        return;
      }

      setRedirecting(true);
      // Navegación completa para asegurar que las cookies recién emitidas
      // estén presentes tanto en Server Components como en el cliente.
      window.location.assign(data.redirectTo || nextPath);
    } catch {
      setError("Error de conexión al validar el enlace. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const title = isRecovery ? "Restablecer contraseña" : "Confirmar tu cuenta";
  const subtitle = isRecovery
    ? "Verificación de seguridad de tu cuenta"
    : "Activación de tu acceso en Essentia Lux";

  return (
    <div className="max-w-md mx-auto">
      <section className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#6A806C] to-[#AF7E44] px-8 py-6">
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="text-white/85 mt-2 text-sm sm:text-base">{subtitle}</p>
        </div>

        <div className="p-8 space-y-6 text-center">
          {error ? (
            <div className="space-y-5">
              <p className="text-sm text-red-600 font-medium leading-relaxed">
                {error}
              </p>

              <Link
                href={isRecovery ? "/recuperar-contrasena" : "/login"}
                className="inline-block w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg text-center"
              >
                {isRecovery ? "Solicitar nuevo enlace" : "Ir a iniciar sesión"}
              </Link>

              <p className="text-sm text-gray-600">
                <Link
                  href={isRecovery ? "/login" : "/registro"}
                  className="text-primary font-semibold hover:underline"
                >
                  {isRecovery ? "Volver a iniciar sesión" : "Crear cuenta nueva"}
                </Link>
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-sm text-gray-600 leading-relaxed">
                {isRecovery
                  ? "Pulsa el botón siguiente para validar tu enlace y elegir tu nueva contraseña. Si solicitaste varios correos seguidos, utiliza siempre el último recibido."
                  : "Pulsa el botón siguiente para confirmar tu correo electrónico y activar tu cuenta en Essentia Lux."}
              </p>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={loading || redirecting}
                className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-8 rounded-xl transition-all duration-200 font-semibold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer"
              >
                {redirecting
                  ? "Redirigiendo..."
                  : loading
                  ? isRecovery
                    ? "Validando enlace..."
                    : "Confirmando cuenta..."
                  : isRecovery
                  ? "Continuar para cambiar contraseña"
                  : "Confirmar mi cuenta"}
              </button>

              <p className="text-xs text-gray-500">
                Este paso evita que el filtro de seguridad de tu correo consuma
                el enlace antes de abrirlo.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
