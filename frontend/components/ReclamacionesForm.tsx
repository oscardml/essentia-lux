"use client";

import { useState } from "react";
import Link from "next/link";

interface ComplaintReceipt {
  referenceCode: string;
  submittedAt: string;
  customerSent: boolean;
}

export default function ReclamacionesForm() {
  const [fullName, setFullName] = useState("");
  const [nifDni, setNifDni] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [incidentDate, setIncidentDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState("");
  const [requestedResolution, setRequestedResolution] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ComplaintReceipt | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!acceptedPrivacy) {
      setError(
        "Debes leer y aceptar la Política de Privacidad para presentar la reclamación."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          nifDni,
          email,
          phone,
          orderRef,
          incidentDate,
          description,
          requestedResolution,
          acceptedPrivacy,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "No se pudo registrar tu reclamación.");
        return;
      }

      setReceipt({
        referenceCode: data.referenceCode,
        submittedAt: data.submittedAt,
        customerSent: Boolean(data.customerSent),
      });
    } catch {
      setError("Error de conexión al enviar la reclamación.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <section className="rounded-2xl border border-[#6A806C]/35 bg-white p-6 sm:p-8 shadow-xl space-y-4">
        <div className="inline-flex items-center rounded-full bg-[#6A806C]/15 px-3 py-1 text-xs font-semibold text-[#4E6450]">
          Reclamación a distancia registrada
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          Acuse de recibo · {receipt.referenceCode}
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Hemos registrado tu reclamación correctamente. Recibirás respuesta motivada en el plazo más breve posible y siempre dentro del <strong>plazo máximo legal de 1 mes</strong> (art. 21.3 del TRLGDCU y normativa de consumo de Cantabria).
        </p>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-1.5">
          <p>
            <strong>Código de referencia:</strong> {receipt.referenceCode}
          </p>
          <p>
            <strong>Fecha y hora de registro:</strong>{" "}
            {new Date(receipt.submittedAt).toLocaleString("es-ES", {
              dateStyle: "long",
              timeStyle: "short",
              timeZone: "Europe/Madrid",
            })}
          </p>
          <p>
            <strong>Reclamante:</strong> {fullName} ({nifDni})
          </p>
          <p>
            <strong>Copia por email:</strong>{" "}
            {receipt.customerSent
              ? `Enviada a ${email}`
              : "Imprime o guarda esta pantalla como justificante."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Imprimir / Guardar justificante
          </button>
          <Link
            href="/condiciones-venta"
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90"
          >
            Volver a Condiciones de Contratación
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#C59D5F]/35 bg-white p-6 sm:p-8 shadow-xl space-y-4"
    >
      <h2 className="text-xl font-bold text-gray-900">
        Presentar Hoja de Reclamación a Distancia
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label
            htmlFor="rec-nombre"
            className="block text-sm font-semibold text-gray-700"
          >
            Nombre y apellidos *
          </label>
          <input
            id="rec-nombre"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nombre completo"
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="rec-nif"
            className="block text-sm font-semibold text-gray-700"
          >
            NIF / NIE / Pasaporte *
          </label>
          <input
            id="rec-nif"
            type="text"
            required
            value={nifDni}
            onChange={(e) => setNifDni(e.target.value)}
            placeholder="12345678A"
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="rec-email"
            className="block text-sm font-semibold text-gray-700"
          >
            Correo electrónico *
          </label>
          <input
            id="rec-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tucorreo@ejemplo.com"
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="rec-telefono"
            className="block text-sm font-semibold text-gray-700"
          >
            Teléfono de contacto *
          </label>
          <input
            id="rec-telefono"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+34 600 000 000"
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="rec-pedido"
            className="block text-sm font-semibold text-gray-700"
          >
            N.º de pedido o servicio (opcional)
          </label>
          <input
            id="rec-pedido"
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            placeholder="Ej. #A1B2C3D4"
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="rec-fecha"
            className="block text-sm font-semibold text-gray-700"
          >
            Fecha de los hechos / compra *
          </label>
          <input
            id="rec-fecha"
            type="date"
            required
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="rec-descripcion"
          className="block text-sm font-semibold text-gray-700"
        >
          Descripción clara de los hechos o motivo de la queja/reclamación *
        </label>
        <textarea
          id="rec-descripcion"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explica lo ocurrido..."
          className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="rec-pretension"
          className="block text-sm font-semibold text-gray-700"
        >
          Pretensión / solución solicitada *
        </label>
        <textarea
          id="rec-pretension"
          rows={2}
          required
          value={requestedResolution}
          onChange={(e) => setRequestedResolution(e.target.value)}
          placeholder="Ej. sustitución del producto, reembolso, aclaración..."
          className="w-full p-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-black focus:border-[#6A806C] focus:bg-white outline-none text-sm"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 space-y-1.5">
        <label
          htmlFor="rec-privacidad"
          className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 cursor-pointer select-none"
        >
          <input
            id="rec-privacidad"
            type="checkbox"
            checked={acceptedPrivacy}
            onChange={(e) => setAcceptedPrivacy(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#6A806C] focus:ring-[#6A806C] shrink-0"
          />
          <span className="leading-snug">
            He leído y acepto la{" "}
            <Link
              href="/politica-privacidad"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              Política de Privacidad
            </Link>
            .
          </span>
        </label>
        <p className="text-[11px] text-gray-500 pl-6 leading-relaxed">
          Responsable: DIANA CATALINA TENJO MARROQUIN (NIF 60405779M, info@essluxam.com). Finalidad: tramitar y responder tu reclamación conforme a la normativa de consumo (plazo legal de conservación). Derechos: acceso, rectificación, supresión y reclamación ante la AEPD.
        </p>
      </div>

      {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 px-6 rounded-xl font-semibold text-base disabled:opacity-50 cursor-pointer"
      >
        {submitting
          ? "Enviando reclamación..."
          : "Enviar Hoja de Reclamación a Distancia"}
      </button>
    </form>
  );
}
