"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const RESEND_COOLDOWN_SECONDS = 60;

export default function RecuperarContrasenaPage() {
  return (
    <Suspense>
      <RecuperarContrasenaForm />
    </Suspense>
  );
}

function RecuperarContrasenaForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(
    urlError === "enlace_invalido"
      ? "El enlace de recuperación ha caducado o ya ha sido utilizado. Solicita uno nuevo."
      : null
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldown > 0) return;

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Introduce tu correo electrónico.");
      return;
    }

    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      cleanEmail,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/restablecer-contrasena`,
      }
    );

    setLoading(false);

    if (resetError) {
      const msg = resetError.message.toLowerCase();
      if (resetError.status === 429 || msg.includes("rate limit")) {
        setError(
          "Has realizado varias solicitudes seguidas. Espera unos minutos antes de volver a intentarlo."
        );
      } else {
        setError(
          "No se pudo enviar el correo de recuperación. Inténtalo de nuevo en unos instantes."
        );
      }
      return;
    }

    setSent(true);
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  return (
    <div className="max-w-md mx-auto">
      <section className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#6A806C] to-[#AF7E44] px-8 py-6">
          <h1 className="text-2xl font-bold text-white">
            Recuperar contraseña
          </h1>
          <p className="text-white/85 mt-2 text-sm sm:text-base">
            Te enviaremos un enlace seguro a tu correo para crear una nueva
            contraseña
          </p>
        </div>

        <div className="p-8 space-y-6">
          {sent ? (
            <div className="space-y-5 text-center">
              <div className="rounded-xl border border-[#6A806C]/30 bg-[#6A806C]/10 p-4 text-sm text-gray-700 leading-relaxed">
                Si existe una cuenta asociada a{" "}
                <strong className="text-gray-900">{email.trim()}</strong>, te
                hemos enviado un correo con el enlace para cambiar tu
                contraseña. Revisa también la carpeta de{" "}
                <strong>spam o correo no deseado</strong>.
              </div>

              <button
                type="button"
                disabled={loading || cooldown > 0}
                onClick={handleSubmit}
                className="w-full py-3 px-6 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {cooldown > 0
                  ? `Reenviar enlace en ${cooldown} s`
                  : "Enviar otro enlace"}
              </button>

              <p className="text-sm text-gray-600">
                <Link
                  href="/login"
                  className="text-primary font-semibold hover:underline"
                >
                  Volver a iniciar sesión
                </Link>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="recovery-email"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Correo electrónico de tu cuenta
                </label>
                <input
                  id="recovery-email"
                  type="email"
                  required
                  autoComplete="email"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
                  placeholder="tucorreo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {error && (
                <p className="text-red-600 text-sm font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || cooldown > 0}
                className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-8 rounded-xl transition-all duration-200 font-semibold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer"
              >
                {loading
                  ? "Enviando enlace..."
                  : "Enviar enlace de recuperación"}
              </button>

              <p className="text-center text-sm text-gray-600">
                ¿Ya recuerdas tu contraseña?{" "}
                <Link
                  href="/login"
                  className="text-primary font-semibold hover:underline"
                >
                  Inicia sesión
                </Link>
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
