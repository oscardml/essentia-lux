"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaLock, FaCheck, FaTrashAlt } from "react-icons/fa";
import { createClient } from "@/lib/supabase/client";

export default function SeguridadCuenta() {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setDeletingAccount(true);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setDeleteError(
          data.error || "No se pudo eliminar tu cuenta. Escríbenos a info@essluxam.com."
        );
        setDeletingAccount(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setDeleteError("Error de conexión al eliminar la cuenta.");
      setDeletingAccount(false);
    }
  };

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
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      setError("No se pudo cambiar la contraseña. Vuelve a iniciar sesión e inténtalo de nuevo.");
      return;
    }

    setPassword("");
    setRepeat("");
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setAbierto(false);
    }, 2500);
  };

  return (
    <section className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8">
      <h2 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <FaLock className="text-primary text-base" />
        Seguridad
      </h2>
      <p className="text-sm text-gray-500 mb-5">
        Cambia tu contraseña de acceso cuando lo necesites.
      </p>

      {!abierto ? (
        <button
          onClick={() => setAbierto(true)}
          className="w-full sm:w-auto px-6 border-2 border-primary text-primary py-3 rounded-xl font-semibold hover:bg-primary/5 transition-all duration-200"
        >
          Cambiar contraseña
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="newPassword"
              className="block text-sm font-semibold text-gray-700"
            >
              Nueva contraseña
            </label>
            <input
              id="newPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="repeatPassword"
              className="block text-sm font-semibold text-gray-700"
            >
              Repite la contraseña
            </label>
            <input
              id="repeatPassword"
              type="password"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              placeholder="Vuelve a escribirla"
              className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white transition-all duration-200 outline-none"
            />
          </div>

          {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 bg-primary hover:bg-primary/90 text-white py-3 rounded-xl font-semibold disabled:opacity-40 transition-all duration-200 flex items-center justify-center gap-2"
            >
              {saved ? (
                <>
                  <FaCheck /> Contraseña actualizada
                </>
              ) : saving ? (
                "Guardando..."
              ) : (
                "Guardar contraseña"
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setAbierto(false);
                setError(null);
                setPassword("");
                setRepeat("");
              }}
              className="px-6 py-3 rounded-xl font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <FaTrashAlt className="text-red-600 text-sm" />
          Derecho de supresión y baja de cuenta (Art. 17 RGPD)
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Puedes eliminar permanentemente tu cuenta web y tu perfil personal en cualquier momento. Los datos de facturación o historias clínicas exigidos por ley permanecerán bloqueados durante los plazos legales aplicables (art. 17.3.b RGPD).
        </p>

        {!confirmDeleteOpen ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 border border-red-300 text-red-700 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors cursor-pointer"
          >
            Eliminar mi cuenta
          </button>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50/80 p-4 space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-red-900">
              Esta acción borrará tu acceso y datos de perfil de forma irreversible. ¿Confirmas la eliminación de tu cuenta?
            </p>
            {deleteError && (
              <p className="text-xs sm:text-sm text-red-700 font-medium">
                {deleteError}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={handleDeleteAccount}
                className="px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {deletingAccount
                  ? "Eliminando cuenta..."
                  : "Confirmar eliminación definitiva"}
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  setDeleteError(null);
                }}
                className="px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
