"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaCheck } from "react-icons/fa";
import { createClient } from "@/lib/supabase/client";
import {
  buildAuthConfirmPath,
  isValidEmailOtpType,
} from "@/lib/auth-redirect";

export default function RestablecerContrasenaPage() {
  return (
    <Suspense>
      <RestablecerContrasenaForm />
    </Suspense>
  );
}

function RestablecerContrasenaForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        session?.user &&
        (event === "PASSWORD_RECOVERY" ||
          event === "SIGNED_IN" ||
          event === "INITIAL_SESSION")
      ) {
        setHasSession(true);
        setChecking(false);
      }
    });

    const verifyAccess = async () => {
      const code = searchParams.get("code");
      const tokenHash = searchParams.get("token_hash");
      const rawType = searchParams.get("type");

      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      } else if (tokenHash && isValidEmailOtpType(rawType)) {
        const {
          data: { user: existingUser },
        } = await supabase.auth.getUser();
        if (!active) return;

        if (!existingUser) {
          router.replace(
            buildAuthConfirmPath({
              tokenHash,
              type: rawType,
              next: "/restablecer-contrasena",
            })
          );
          return;
        }
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user) {
        setHasSession(true);
        setChecking(false);
        return;
      }

      // Si llega un token implícito en el hash (#access_token=...), damos un margen
      // breve para que Supabase complete la sesión antes de dar el enlace por inválido.
      const hasImplicitHash =
        typeof window !== "undefined" &&
        window.location.hash.includes("access_token=");

      if (hasImplicitHash) {
        setTimeout(async () => {
          if (!active) return;
          const { data } = await supabase.auth.getUser();
          if (!active) return;
          setHasSession(Boolean(data.user));
          setChecking(false);
        }, 600);
      } else {
        setChecking(false);
      }
    };

    verifyAccess();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== repeat) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (updateError) {
      setError(
        "No se pudo guardar la nueva contraseña. Es posible que el enlace haya caducado; solicita uno nuevo."
      );
      return;
    }

    setUpdated(true);
  };

  return (
    <div className="max-w-md mx-auto">
      <section className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#6A806C] to-[#AF7E44] px-8 py-6">
          <h1 className="text-2xl font-bold text-white">
            Nueva contraseña
          </h1>
          <p className="text-white/85 mt-2 text-sm sm:text-base">
            Elige una nueva contraseña segura para acceder a tu cuenta
          </p>
        </div>

        <div className="p-8">
          {checking ? (
            <p className="text-center text-sm text-gray-500 py-6">
              Verificando enlace de recuperación...
            </p>
          ) : updated ? (
            <div className="text-center space-y-5">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#6A806C]/15 text-[#4E6450] flex items-center justify-center">
                <FaCheck className="text-lg" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-gray-900">
                  ¡Contraseña actualizada!
                </h2>
                <p className="text-sm text-gray-600">
                  Tu contraseña se ha cambiado correctamente y ya has iniciado
                  sesión.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <Link
                  href="/mi-cuenta"
                  className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg text-center"
                >
                  Ir a mi cuenta
                </Link>
                <Link
                  href="/tienda"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Ir a la tienda
                </Link>
              </div>
            </div>
          ) : !hasSession ? (
            <div className="text-center space-y-5">
              <p className="text-sm text-gray-600 leading-relaxed">
                Este enlace de recuperación no es válido o ha caducado. Los
                enlaces son de un solo uso y tienen validez limitada.
              </p>
              <Link
                href="/recuperar-contrasena"
                className="inline-block w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg text-center"
              >
                Solicitar nuevo enlace
              </Link>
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
                  htmlFor="reset-password"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Nueva contraseña
                </label>
                <input
                  id="reset-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="reset-password-repeat"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Repite la nueva contraseña
                </label>
                <input
                  id="reset-password-repeat"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
                  placeholder="Vuelve a escribirla"
                  value={repeat}
                  onChange={(e) => setRepeat(e.target.value)}
                />
              </div>

              {error && (
                <p className="text-red-600 text-sm font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-8 rounded-xl transition-all duration-200 font-semibold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer"
              >
                {saving ? "Guardando..." : "Guardar nueva contraseña"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
