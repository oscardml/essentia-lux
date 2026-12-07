"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function sanitizeRedirectTarget(rawTarget: string | null): string {
  if (!rawTarget || !rawTarget.startsWith("/") || rawTarget.startsWith("//")) {
    return "/mi-cuenta";
  }
  return rawTarget;
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "enlace_invalido"
      ? "El enlace de verificación ha caducado o no es válido."
      : null
  );

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) return;

    let cancelled = false;
    const supabase = createClient();

    supabase.auth.exchangeCodeForSession(code).then(({ error: exchangeError }) => {
      if (cancelled) return;
      if (exchangeError) {
        setError("El enlace de confirmación ha caducado o ya ha sido utilizado.");
        return;
      }
      const redirectTo = sanitizeRedirectTarget(searchParams.get("redirectTo"));
      router.replace(redirectTo);
      router.refresh();
    });

    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        setError(
          "Tu correo aún no está confirmado. Revisa tu bandeja de entrada o spam y pulsa el enlace de verificación."
        );
      } else {
        setError("Email o contraseña incorrectos.");
      }
      return;
    }

    const redirectTo = sanitizeRedirectTarget(searchParams.get("redirectTo"));
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <div className="max-w-md mx-auto">
      <section className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#6A806C] to-[#AF7E44] px-8 py-6">
          <h1 className="text-2xl font-bold text-white">Iniciar sesión</h1>
          <p className="text-white/80 mt-2">Accede a tu cuenta de Essentia Lux</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              required
              className="w-full p-4 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                Contraseña
              </label>
              <Link
                href="/recuperar-contrasena"
                className="text-xs sm:text-sm font-semibold text-[#AF7E44] hover:underline"
              >
                ¿Has olvidado tu contraseña?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full p-4 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#6A806C] to-[#AF7E44] text-white py-4 px-8 rounded-xl hover:opacity-90 transition-all duration-200 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 shadow-lg"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>

          <p className="text-center text-sm text-gray-600">
            ¿No tienes cuenta?{" "}
            <Link href="/registro" className="text-[#AF7E44] font-semibold hover:underline">
              Regístrate
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
