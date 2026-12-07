"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaUser, FaSignOutAlt, FaSignInAlt } from "react-icons/fa";
import { useAuth } from "@/lib/auth-context";

export default function AuthNavItem() {
  const router = useRouter();
  const { user, loaded, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  // Mientras no sepamos si hay sesión reservamos el hueco, así la cabecera
  // no "salta" al cargar.
  if (!loaded) return <div className="w-[118px] sm:w-[132px] h-8 sm:h-9" aria-hidden />;

  if (user) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5">
        <Link
          href="/mi-cuenta"
          title="Mi cuenta"
          aria-label="Mi cuenta"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-[#6A806C]/30 bg-white hover:bg-[#6A806C]/10 text-gray-700 hover:text-secondary font-semibold text-[11px] sm:text-xs whitespace-nowrap transition-all duration-300 shadow-sm"
        >
          <FaUser className="text-xs sm:text-sm text-secondary shrink-0" />
          <span>Mi cuenta</span>
        </Link>
        <button
          onClick={handleLogout}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          className="flex items-center justify-center p-1.5 sm:p-2 rounded-full text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all duration-300 cursor-pointer"
        >
          <FaSignOutAlt className="text-base sm:text-lg" />
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      title="Acceso clientes · Iniciar sesión"
      aria-label="Acceso clientes"
      className="group inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full border border-[#AF7E44]/40 bg-[#FAF6EF] hover:bg-primary hover:text-white text-gray-800 font-semibold text-[11px] sm:text-xs md:text-sm whitespace-nowrap transition-all duration-300 shadow-sm"
    >
      <FaSignInAlt className="text-xs sm:text-sm text-primary group-hover:text-white transition-colors shrink-0" />
      <span>Acceso clientes</span>
    </Link>
  );
}
