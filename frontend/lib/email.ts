import nodemailer from "nodemailer";

interface EventRegistrationEmailParams {
  fullName: string;
  phone: string;
  instagramHandle: string;
  eventTitle: string;
  eventDate: string;
  spotsRemaining: number;
}

export interface OrderEmailLineItem {
  productName: string;
  unitPriceCents: number;
  quantity: number;
  isShipping?: boolean;
}

export interface OrderConfirmationEmailParams {
  orderId: string;
  createdAt: string;
  customerEmail: string | null;
  customerName?: string | null;
  customerNifCif?: string | null;
  subtotalCents: number;
  discountCents: number;
  discountCode?: string | null;
  shippingCents: number;
  totalCents: number;
  currency: string;
  items: OrderEmailLineItem[];
  shippingAddress: {
    name?: string | null;
    line1?: string | null;
    line2?: string | null;
    postalCode?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
  } | null;
  postalMismatchWarning?: string | null;
  siteUrl: string;
}

export interface WithdrawalConfirmationEmailParams {
  orderId: string;
  requestedAt: string;
  customerName: string;
  customerEmail: string | null;
  refundId: string | null;
  refundedCents: number;
  currency: string;
  reason?: string | null;
  items: OrderEmailLineItem[];
  siteUrl: string;
}

export interface ComplaintReceiptEmailParams {
  referenceCode: string;
  submittedAt: string;
  fullName: string;
  nifDni: string;
  email: string;
  phone: string;
  orderRef?: string | null;
  incidentDate: string;
  description: string;
  requestedResolution: string;
  siteUrl: string;
}

const CLINIC_EMAIL = "info@essluxam.com";

function getSenderAddress(username: string): string {
  return `"Essentia Lux Aesthetic Medicine" <${username}>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCents(cents: number, currency = "eur"): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

function formatSpanishDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  });
}

function buildBrandEmailHtml(params: {
  headerTitle: string;
  headerSubtitle: string;
  badgeText?: string;
  bodyHtml: string;
  footerText: string;
}): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
    .container { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #AF7E44 0%, #6A806C 100%); padding: 28px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0 0 6px 0; font-size: 21px; font-weight: 700; }
    .header p { margin: 0; font-size: 13px; opacity: 0.92; }
    .content { padding: 28px 24px; font-size: 14px; line-height: 1.55; }
    .badge { display: inline-block; background-color: #faf4eb; color: #8f642b; border: 1px solid #e7d3b3; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; margin-bottom: 16px; }
    .card { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 16px 0; }
    .alert-box { background-color: #fef2f2; border: 1px solid #fecaca; color: #991b1b; border-radius: 10px; padding: 12px 14px; margin: 14px 0; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { text-align: left; padding: 8px 4px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
    th.num, td.num { text-align: right; white-space: nowrap; }
    .total-row td { font-weight: 700; font-size: 15px; border-bottom: none; padding-top: 12px; color: #0f172a; }
    .footer { background-color: #f1f5f9; padding: 16px 24px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.5; }
    a { color: #AF7E44; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${escapeHtml(params.headerTitle)}</h1>
      <p>${escapeHtml(params.headerSubtitle)}</p>
    </div>
    <div class="content">
      ${params.badgeText ? `<span class="badge">${escapeHtml(params.badgeText)}</span>` : ""}
      ${params.bodyHtml}
    </div>
    <div class="footer">${params.footerText}</div>
  </div>
</body>
</html>`;
}

function getTransporter() {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const rawPassword = process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "";
  // Las contraseñas de aplicación de Google vienen con espacios (ej. "abcd efgh ijkl mnop").
  // Se eliminan para asegurar la autenticación correcta vía SASL.
  const password = rawPassword.replace(/\s+/g, "");
  const host = process.env.SMTP_HOST?.trim();
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 465;

  if (!username || !password) {
    return null;
  }

  return host
    ? nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user: username, pass: password },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000,
      })
    : nodemailer.createTransport({
        service: "gmail",
        auth: { user: username, pass: password },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000,
      });
}

/**
 * Verifica si la configuración SMTP está activa y valida la conexión con el servidor de correo.
 */
export async function verifyEmailConfiguration(): Promise<{
  configured: boolean;
  connected: boolean;
  message: string;
}> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const password = (process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "").replace(/\s+/g, "");

  if (!username || !password) {
    return {
      configured: false,
      connected: false,
      message: "Variables SMTP_USERNAME y/o SMTP_PASSWORD no detectadas en el entorno.",
    };
  }

  const transporter = getTransporter();
  if (!transporter) {
    return {
      configured: false,
      connected: false,
      message: "No se pudo instanciar el transporte de correo.",
    };
  }

  try {
    await transporter.verify();
    return {
      configured: true,
      connected: true,
      message: `Conexión SMTP verificada exitosamente con el remitente: ${username}`,
    };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Error desconocido al conectar con el servidor SMTP";
    return {
      configured: true,
      connected: false,
      message: `Error de autenticación SMTP: ${errorMsg}`,
    };
  }
}

export async function sendEventRegistrationEmail(params: EventRegistrationEmailParams): Promise<{ sent: boolean; message: string }> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const transporter = getTransporter();

  if (!transporter || !username) {
    console.warn(
      `[EVENT NOTIFICATION] Aviso: SMTP_USERNAME o SMTP_PASSWORD no configurados. Registro para ${params.fullName} (${params.phone}, @${params.instagramHandle}) procesado sin envío de email.`
    );
    return {
      sent: false,
      message: "Credenciales SMTP no configuradas. Se guardó el registro en base de datos correctamente.",
    };
  }

  try {
    const cleanHandle = params.instagramHandle.replace("@", "");
    const htmlContent = buildBrandEmailHtml({
      headerTitle: "Nueva Inscripción a Evento",
      headerSubtitle: "Essentia Lux Aesthetic Medicine",
      badgeText: `Evento: ${params.eventTitle}`,
      bodyHtml: `
        <p style="margin-top:0;">Se ha recibido una nueva solicitud de plaza para el evento del <strong>${escapeHtml(params.eventDate)}</strong>.</p>
        <div class="card">
          <table>
            <tr><td><strong>Nombre completo:</strong></td><td class="num">${escapeHtml(params.fullName)}</td></tr>
            <tr><td><strong>Teléfono móvil:</strong></td><td class="num">${escapeHtml(params.phone)}</td></tr>
            <tr><td><strong>Instagram:</strong></td><td class="num">@${escapeHtml(cleanHandle)}</td></tr>
            <tr><td><strong>Plazas restantes:</strong></td><td class="num">${params.spotsRemaining} plazas</td></tr>
          </table>
        </div>
        <p style="font-size:13px;color:#64748b;">* Recuerda verificar que el usuario siga las cuentas oficiales <strong>@essentialux_am</strong> y <strong>@corpore10cantabria</strong>.</p>
      `,
      footerText: "Mensaje automático generado por Essentia Lux Web · info@essluxam.com",
    });

    await transporter.sendMail({
      from: `"Essentia Lux Eventos" <${username}>`,
      to: CLINIC_EMAIL,
      subject: `Nueva inscripción: ${params.fullName} (${params.eventTitle})`,
      text: `Nueva inscripción al evento ${params.eventTitle}:\n\n- Nombre: ${params.fullName}\n- Teléfono: ${params.phone}\n- Instagram: @${cleanHandle}\n- Plazas restantes: ${params.spotsRemaining}`,
      html: htmlContent,
    });

    return { sent: true, message: "Correo enviado correctamente a info@essluxam.com" };
  } catch (error) {
    console.error("[EVENT NOTIFICATION ERROR]", error);
    return {
      sent: false,
      message: error instanceof Error ? error.message : "Error enviando correo",
    };
  }
}

function renderOrderItemsTable(params: {
  items: OrderEmailLineItem[];
  subtotalCents: number;
  discountCents: number;
  discountCode?: string | null;
  shippingCents: number;
  totalCents: number;
  currency: string;
}): string {
  const rows = params.items
    .map(
      (item) => `
      <tr>
        <td>${item.quantity} &times; ${escapeHtml(item.productName)}</td>
        <td class="num">${escapeHtml(formatCents(item.unitPriceCents * item.quantity, params.currency))}</td>
      </tr>`
    )
    .join("");

  const discountRow =
    params.discountCents > 0
      ? `<tr>
          <td>Descuento${params.discountCode ? ` (${escapeHtml(params.discountCode)})` : ""}</td>
          <td class="num">-${escapeHtml(formatCents(params.discountCents, params.currency))}</td>
        </tr>`
      : "";

  return `
    <table>
      <thead>
        <tr>
          <th>Concepto</th>
          <th class="num">Importe</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr>
          <td>Subtotal productos (IVA incluido)</td>
          <td class="num">${escapeHtml(formatCents(params.subtotalCents, params.currency))}</td>
        </tr>
        ${discountRow}
        <tr>
          <td>Gastos de envío</td>
          <td class="num">${
            params.shippingCents === 0
              ? "Gratis (0,00 €)"
              : escapeHtml(formatCents(params.shippingCents, params.currency))
          }</td>
        </tr>
        <tr class="total-row">
          <td>Total pagado (IVA incluido)</td>
          <td class="num">${escapeHtml(formatCents(params.totalCents, params.currency))}</td>
        </tr>
      </tbody>
    </table>`;
}

function formatShippingAddressText(
  shippingAddress: OrderConfirmationEmailParams["shippingAddress"]
): string {
  if (!shippingAddress) return "Pendiente de verificación en pasarela Stripe.";
  return [
    shippingAddress.name,
    shippingAddress.line1,
    shippingAddress.line2,
    [shippingAddress.postalCode, shippingAddress.city].filter(Boolean).join(" "),
    shippingAddress.state,
    shippingAddress.country,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Envía el acuse de recibo y confirmación contractual (art. 28 LSSI-CE) al cliente tras el pago,
 * además del aviso interno de preparación de envío a la clínica.
 */
export async function sendOrderConfirmationEmails(
  params: OrderConfirmationEmailParams
): Promise<{ customerSent: boolean; clinicSent: boolean }> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const transporter = getTransporter();

  if (!transporter || !username) {
    console.warn(`[ORDER EMAIL] SMTP no configurado. Pedido ${params.orderId} pagado sin email.`);
    return { customerSent: false, clinicSent: false };
  }

  const orderShort = params.orderId.slice(0, 8).toUpperCase();
  const formattedDate = formatSpanishDateTime(params.createdAt);
  const addressText = formatShippingAddressText(params.shippingAddress);
  const tableHtml = renderOrderItemsTable({
    items: params.items,
    subtotalCents: params.subtotalCents,
    discountCents: params.discountCents,
    discountCode: params.discountCode,
    shippingCents: params.shippingCents,
    totalCents: params.totalCents,
    currency: params.currency,
  });

  const sellerFooter =
    "DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) · NIF 60405779M · C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander (Cantabria) · Tel. +34 691 58 97 89 · info@essluxam.com";

  let customerSent = false;
  let clinicSent = false;

  if (params.customerEmail) {
    try {
      const customerHtml = buildBrandEmailHtml({
        headerTitle: "Confirmación de tu pedido",
        headerSubtitle: "Essentia Lux Aesthetic Medicine · Tienda Online",
        badgeText: `Pedido #${orderShort} · Pago confirmado`,
        bodyHtml: `
          <p>Hola${params.customerName ? ` ${escapeHtml(params.customerName)}` : ""},</p>
          <p>Hemos recibido correctamente tu pago a través de Stripe. Este correo sirve como <strong>confirmación electrónica y justificante de tu compra</strong> conforme al artículo 28 de la LSSI-CE.</p>
          <div class="card">
            <p style="margin:0 0 8px 0;"><strong>Referencia:</strong> ${escapeHtml(params.orderId)}<br>
            <strong>Fecha y hora:</strong> ${escapeHtml(formattedDate)}${
              params.customerNifCif
                ? `<br><strong>NIF / CIF:</strong> ${escapeHtml(params.customerNifCif)}`
                : ""
            }</p>
            ${tableHtml}
          </div>
          <div class="card">
            <p style="margin:0;"><strong>Dirección de envío:</strong><br>${escapeHtml(addressText)}</p>
            <p style="margin:10px 0 0 0;font-size:13px;color:#475569;">
              <strong>Plazo de expedición y entrega:</strong> Tu pedido se enviará en las primeras <strong>24 a 48 horas hábiles</strong> desde la solicitud. En Santander y municipios cercanos (~20 km) la entrega es gratuita en ese mismo plazo; para el resto de España el plazo final de entrega será el indicado por la empresa de transporte. Recibirás código de seguimiento y notificación de entrega.
            </p>
          </div>
          ${
            params.postalMismatchWarning
              ? `<div class="alert-box"><strong>Aviso sobre código postal de entrega:</strong> ${escapeHtml(
                  params.postalMismatchWarning
                )}</div>`
              : ""
          }
          <p style="font-size:13px;">
            Puedes consultar nuestras <a href="${escapeHtml(params.siteUrl)}/condiciones-venta">Condiciones Generales de Contratación</a> (garantía legal de 3 años y excepciones de higiene para cosmética desprecintada), gestionar el <a href="${escapeHtml(params.siteUrl)}/desistimiento?orderId=${encodeURIComponent(params.orderId)}">derecho de desistimiento (14 días naturales)</a> o acceder al canal de <a href="${escapeHtml(params.siteUrl)}/reclamaciones">hojas de reclamaciones a distancia</a>.
          </p>
        `,
        footerText: sellerFooter,
      });

      await transporter.sendMail({
        from: getSenderAddress(username),
        to: params.customerEmail,
        replyTo: CLINIC_EMAIL,
        subject: `Confirmación de pedido #${orderShort} — Essentia Lux`,
        text: `Gracias por tu compra en Essentia Lux Aesthetic Medicine.\nReferencia: ${params.orderId}\nFecha: ${formattedDate}\nTotal pagado (IVA incluido): ${formatCents(params.totalCents, params.currency)}\nDirección de envío: ${addressText}\n\nExpedición en 24-48 horas hábiles con seguimiento y notificación de entrega.\nCondiciones: ${params.siteUrl}/condiciones-venta\nDesistimiento (14 días): ${params.siteUrl}/desistimiento?orderId=${params.orderId}\nReclamaciones: ${params.siteUrl}/reclamaciones`,
        html: customerHtml,
      });
      customerSent = true;
    } catch (error) {
      console.error("[ORDER CUSTOMER EMAIL ERROR]", error);
    }
  }

  try {
    const clinicHtml = buildBrandEmailHtml({
      headerTitle: "Nuevo pedido pagado en tienda",
      headerSubtitle: "Aviso interno de preparación y envío",
      badgeText: `Pedido #${orderShort}`,
      bodyHtml: `
        <p>Se ha confirmado un nuevo pago en Stripe.</p>
        ${
          params.postalMismatchWarning
            ? `<div class="alert-box"><strong>⚠️ DISCREPANCIA EN ZONA DE ENVÍO:</strong> ${escapeHtml(
                params.postalMismatchWarning
              )}</div>`
            : ""
        }
        <div class="card">
          <p style="margin:0 0 8px 0;">
            <strong>ID Pedido:</strong> ${escapeHtml(params.orderId)}<br>
            <strong>Cliente:</strong> ${escapeHtml(params.customerName || "Sin nombre")}<br>
            ${
              params.customerNifCif
                ? `<strong>NIF / CIF:</strong> ${escapeHtml(params.customerNifCif)}<br>`
                : ""
            }
            <strong>Email cliente:</strong> ${escapeHtml(params.customerEmail || "Sin email")}<br>
            <strong>Fecha:</strong> ${escapeHtml(formattedDate)}<br>
            <strong>Dirección en Stripe:</strong> ${escapeHtml(addressText)}
          </p>
          ${tableHtml}
        </div>

        <p style="font-size:13px;color:#475569;">Recuerda despachar dentro de las primeras <strong>24–48 horas hábiles</strong> y remitir el seguimiento al cliente.</p>
      `,
      footerText: sellerFooter,
    });

    await transporter.sendMail({
      from: getSenderAddress(username),
      to: CLINIC_EMAIL,
      subject: `[TIENDA] Nuevo pedido pagado #${orderShort} (${formatCents(params.totalCents, params.currency)})`,
      text: `Nuevo pedido pagado #${orderShort} (${params.orderId}).\nCliente: ${params.customerName || "-"}${params.customerNifCif ? ` (NIF/CIF: ${params.customerNifCif})` : ""} (${params.customerEmail || "-"})\nTotal: ${formatCents(params.totalCents, params.currency)}\nDirección: ${addressText}${params.postalMismatchWarning ? `\n\nAVISO ENVÍO: ${params.postalMismatchWarning}` : ""}`,
      html: clinicHtml,
    });
    clinicSent = true;
  } catch (error) {
    console.error("[ORDER CLINIC EMAIL ERROR]", error);
  }

  return { customerSent, clinicSent };
}

/**
 * Envía justificante en soporte duradero del desistimiento y reembolso automático al comprador y a la clínica.
 */
export async function sendWithdrawalConfirmationEmails(
  params: WithdrawalConfirmationEmailParams
): Promise<{ customerSent: boolean; clinicSent: boolean }> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const transporter = getTransporter();

  if (!transporter || !username) {
    return { customerSent: false, clinicSent: false };
  }

  const orderShort = params.orderId.slice(0, 8).toUpperCase();
  const formattedDate = formatSpanishDateTime(params.requestedAt);
  const amountFormatted = formatCents(params.refundedCents, params.currency);
  const itemsHtml = params.items
    .map(
      (i) =>
        `<li>${i.quantity} &times; ${escapeHtml(i.productName)} (${escapeHtml(
          formatCents(i.unitPriceCents * i.quantity, params.currency)
        )})</li>`
    )
    .join("");

  const sellerFooter =
    "DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) · NIF 60405779M · C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander · info@essluxam.com";

  let customerSent = false;
  let clinicSent = false;

  if (params.customerEmail) {
    try {
      const customerHtml = buildBrandEmailHtml({
        headerTitle: "Justificante de desistimiento y reembolso",
        headerSubtitle: "Acuse de recibo en soporte duradero (art. 102 y ss. TRLGDCU)",
        badgeText: `Pedido #${orderShort} · Cancelado y reembolsado`,
        bodyHtml: `
          <p>Hola ${escapeHtml(params.customerName)},</p>
          <p>Confirmamos que hemos procesado correctamente tu solicitud de <strong>desistimiento y cancelación automática</strong> del pedido y ordenado el reembolso íntegro a través de Stripe al mismo método de pago empleado.</p>
          <div class="card">
            <p style="margin:0 0 8px 0;">
              <strong>Fecha y hora del desistimiento:</strong> ${escapeHtml(formattedDate)}<br>
              <strong>Referencia del pedido:</strong> ${escapeHtml(params.orderId)}<br>
              <strong>Importe reembolsado:</strong> ${escapeHtml(amountFormatted)}<br>
              <strong>ID devolución Stripe:</strong> ${escapeHtml(params.refundId || "Importe 0 € / sin cargo")}<br>
              ${params.reason ? `<strong>Motivo indicado:</strong> ${escapeHtml(params.reason)}` : ""}
            </p>
            <ul style="margin:8px 0 0 18px;padding:0;">${itemsHtml}</ul>
          </div>
          <p style="font-size:13px;color:#475569;">
            El abono aparecerá en tu tarjeta bancaria en un plazo habitual de 5 a 10 días laborables según tu entidad.<br>
            Si el envío ya hubiera sido expedido o entregado, recuerda que debes devolver los productos <strong>precintados, sin desprecintar y en perfecto estado original</strong> (art. 103.e TRLGDCU) en C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander, asumiendo el coste directo de la devolución conforme a nuestras <a href="${escapeHtml(params.siteUrl)}/condiciones-venta">Condiciones de Contratación</a>.
          </p>
        `,
        footerText: sellerFooter,
      });

      await transporter.sendMail({
        from: getSenderAddress(username),
        to: params.customerEmail,
        replyTo: CLINIC_EMAIL,
        subject: `Confirmación de desistimiento y reembolso — Pedido #${orderShort}`,
        text: `Justificante de desistimiento en Essentia Lux.\nFecha: ${formattedDate}\nPedido: ${params.orderId}\nImporte reembolsado: ${amountFormatted}\nID Reembolso Stripe: ${params.refundId || "-"}\n\nSi el paquete ya hubiera sido entregado, recuerda devolverlo precintado en C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander.`,
        html: customerHtml,
      });
      customerSent = true;
    } catch (error) {
      console.error("[WITHDRAWAL CUSTOMER EMAIL ERROR]", error);
    }
  }

  try {
    const clinicHtml = buildBrandEmailHtml({
      headerTitle: "⚠️ Desistimiento automático recibido",
      headerSubtitle: "Pedido cancelado y reembolsado en Stripe",
      badgeText: `Pedido #${orderShort}`,
      bodyHtml: `
        <div class="alert-box">
          <strong>Acción inmediata:</strong> Este pedido ha sido cancelado mediante el formulario de desistimiento y reembolsado en Stripe. <strong>Si todavía no se ha entregado al transportista, NO lo envíes.</strong> Verifica el stock si el paquete ya estaba en tránsito.
        </div>
        <div class="card">
          <p style="margin:0;">
            <strong>Cliente:</strong> ${escapeHtml(params.customerName)} (${escapeHtml(params.customerEmail || "Sin email")})<br>
            <strong>Fecha:</strong> ${escapeHtml(formattedDate)}<br>
            <strong>ID Pedido:</strong> ${escapeHtml(params.orderId)}<br>
            <strong>ID Reembolso Stripe:</strong> ${escapeHtml(params.refundId || "-")}<br>
            <strong>Importe devuelto:</strong> ${escapeHtml(amountFormatted)}<br>
            ${params.reason ? `<strong>Motivo:</strong> ${escapeHtml(params.reason)}` : ""}
          </p>
          <ul style="margin:8px 0 0 18px;padding:0;">${itemsHtml}</ul>
        </div>
      `,
      footerText: sellerFooter,
    });

    await transporter.sendMail({
      from: getSenderAddress(username),
      to: CLINIC_EMAIL,
      subject: `[URGENTE DESISTIMIENTO] Pedido #${orderShort} cancelado y reembolsado`,
      text: `DESISTIMIENTO AUTOMÁTICO — NO ENVIAR SI AÚN NO SE HA EXPEDIDO.\nPedido: ${params.orderId}\nCliente: ${params.customerName} (${params.customerEmail || "-"})\nReembolso: ${amountFormatted} (${params.refundId || "-"})`,
      html: clinicHtml,
    });
    clinicSent = true;
  } catch (error) {
    console.error("[WITHDRAWAL CLINIC EMAIL ERROR]", error);
  }

  return { customerSent, clinicSent };
}

/**
 * Envía acuse de recibo de hoja de reclamaciones a distancia al consumidor y copia formal a la clínica.
 */
export async function sendComplaintReceiptEmails(
  params: ComplaintReceiptEmailParams
): Promise<{ customerSent: boolean; clinicSent: boolean }> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const transporter = getTransporter();

  if (!transporter || !username) {
    return { customerSent: false, clinicSent: false };
  }

  const formattedDate = formatSpanishDateTime(params.submittedAt);
  const detailsHtml = `
    <div class="card">
      <table>
        <tr><td><strong>N.º de referencia:</strong></td><td class="num">${escapeHtml(params.referenceCode)}</td></tr>
        <tr><td><strong>Fecha registro:</strong></td><td class="num">${escapeHtml(formattedDate)}</td></tr>
        <tr><td><strong>Reclamante:</strong></td><td class="num">${escapeHtml(params.fullName)}</td></tr>
        <tr><td><strong>NIF / NIE:</strong></td><td class="num">${escapeHtml(params.nifDni)}</td></tr>
        <tr><td><strong>Correo / Teléfono:</strong></td><td class="num">${escapeHtml(params.email)} · ${escapeHtml(params.phone)}</td></tr>
        ${params.orderRef ? `<tr><td><strong>Pedido / Servicio:</strong></td><td class="num">${escapeHtml(params.orderRef)}</td></tr>` : ""}
        <tr><td><strong>Fecha de los hechos:</strong></td><td class="num">${escapeHtml(params.incidentDate)}</td></tr>
      </table>
      <p style="margin:12px 0 4px 0;"><strong>Descripción de los hechos:</strong><br>${escapeHtml(params.description).replace(/\n/g, "<br>")}</p>
      <p style="margin:10px 0 0 0;"><strong>Pretensión / solución solicitada:</strong><br>${escapeHtml(params.requestedResolution).replace(/\n/g, "<br>")}</p>
    </div>
  `;

  const sellerFooter =
    "DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) · NIF 60405779M · C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander · info@essluxam.com";

  let customerSent = false;
  let clinicSent = false;

  try {
    const customerHtml = buildBrandEmailHtml({
      headerTitle: "Acuse de recibo de Reclamación a Distancia",
      headerSubtitle: "Canal oficial de atención al consumidor (Cantabria · Art. 21 TRLGDCU)",
      badgeText: `Referencia: ${params.referenceCode}`,
      bodyHtml: `
        <p>Hola ${escapeHtml(params.fullName)},</p>
        <p>Hemos registrado tu reclamación a distancia. Te daremos respuesta en el plazo más breve posible y siempre dentro del <strong>plazo máximo legal de 1 mes</strong> desde su recepción (art. 21.3 del TRLGDCU y normativa de consumo de Cantabria).</p>
        ${detailsHtml}
        <p style="font-size:12px;color:#475569;">Si deseas además descargar y presentar el formulario oficial en el Servicio de Consumo del Gobierno de Cantabria o ante tu OMIC, encontrarás las instrucciones en <a href="${escapeHtml(params.siteUrl)}/reclamaciones">${escapeHtml(params.siteUrl)}/reclamaciones</a>.</p>
      `,
      footerText: sellerFooter,
    });

    await transporter.sendMail({
      from: getSenderAddress(username),
      to: params.email,
      replyTo: CLINIC_EMAIL,
      subject: `Acuse de recibo de reclamación ${params.referenceCode} — Essentia Lux`,
      text: `Reclamación registrada con referencia ${params.referenceCode} el ${formattedDate}.\nPlazo máximo legal de respuesta: 1 mes.\n\nReclamante: ${params.fullName} (${params.nifDni})\nDescripción: ${params.description}\nPretensión: ${params.requestedResolution}`,
      html: customerHtml,
    });
    customerSent = true;
  } catch (error) {
    console.error("[COMPLAINT CUSTOMER EMAIL ERROR]", error);
  }

  try {
    const clinicHtml = buildBrandEmailHtml({
      headerTitle: "Nueva Hoja de Reclamaciones a Distancia",
      headerSubtitle: "Notificación interna obligatoria",
      badgeText: `Referencia: ${params.referenceCode}`,
      bodyHtml: `
        <p>Un usuario ha registrado una reclamación a través del canal telemático de la web. Recuerda contestar dentro del plazo máximo legal de 1 mes.</p>
        ${detailsHtml}
      `,
      footerText: sellerFooter,
    });

    await transporter.sendMail({
      from: getSenderAddress(username),
      to: CLINIC_EMAIL,
      replyTo: params.email,
      subject: `[RECLAMACIÓN ${params.referenceCode}] ${params.fullName}`,
      text: `Nueva reclamación ${params.referenceCode}\nReclamante: ${params.fullName} (${params.nifDni})\nEmail: ${params.email} · Tel: ${params.phone}\nDescripción: ${params.description}\nPretensión: ${params.requestedResolution}`,
      html: clinicHtml,
    });
    clinicSent = true;
  } catch (error) {
    console.error("[COMPLAINT CLINIC EMAIL ERROR]", error);
  }

  return { customerSent, clinicSent };
}

export async function sendAccountDeletionConfirmationEmail(params: {
  email: string;
  fullName?: string | null;
}): Promise<void> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const transporter = getTransporter();
  if (!transporter || !username) return;

  const html = buildBrandEmailHtml({
    headerTitle: "Confirmación de supresión de cuenta",
    headerSubtitle: "Derecho de supresión (Art. 17 RGPD)",
    badgeText: "Cuenta eliminada",
    bodyHtml: `
      <p>Hola${params.fullName ? ` ${escapeHtml(params.fullName)}` : ""},</p>
      <p>Confirmamos que hemos procedido a eliminar tu cuenta de acceso y tu perfil personal en <strong>Essentia Lux Aesthetic Medicine</strong> conforme al artículo 17 del RGPD.</p>
      <p style="font-size:13px;color:#475569;">En caso de existir pedidos o historias clínicas previas, los datos estrictamente necesarios se conservarán debidamente bloqueados durante los plazos exigidos por la normativa fiscal y sanitaria vigente (art. 17.3.b RGPD).</p>
    `,
    footerText:
      "DIANA CATALINA TENJO MARROQUIN (NIF 60405779M) · C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander · info@essluxam.com",
  });

  await Promise.allSettled([
    transporter.sendMail({
      from: getSenderAddress(username),
      to: params.email,
      subject: "Confirmación de baja de cuenta — Essentia Lux",
      text: "Tu cuenta en Essentia Lux Aesthetic Medicine ha sido eliminada conforme al art. 17 del RGPD.",
      html,
    }),
    transporter.sendMail({
      from: getSenderAddress(username),
      to: CLINIC_EMAIL,
      subject: `[RGPD SUPRESIÓN] Baja de cuenta de usuario (${params.email})`,
      text: `El usuario ${params.email} ejerció el derecho de supresión eliminando su cuenta desde /mi-cuenta.`,
      html,
    }),
  ]);
}

async function sendAuthActionEmail(params: {
  to: string;
  subject: string;
  headerTitle: string;
  headerSubtitle: string;
  badgeText: string;
  introHtml: string;
  buttonLabel: string;
  actionUrl: string;
  noteHtml: string;
  plainText: string;
  logTag: string;
}): Promise<{ sent: boolean; error?: string }> {
  const username = (process.env.SMTP_USERNAME || process.env.SMTP_USER || "").trim();
  const transporter = getTransporter();

  if (!transporter || !username) {
    const msg = "Variables SMTP_USERNAME y/o SMTP_PASSWORD no configuradas.";
    console.error(`[${params.logTag}]`, msg);
    return { sent: false, error: msg };
  }

  const safeUrl = escapeHtml(params.actionUrl);
  const html = buildBrandEmailHtml({
    headerTitle: params.headerTitle,
    headerSubtitle: params.headerSubtitle,
    badgeText: params.badgeText,
    bodyHtml: `
      ${params.introHtml}
      <div style="text-align:center;margin:24px 0;">
        <a href="${safeUrl}" style="display:inline-block;background-color:#AF7E44;color:#ffffff;text-decoration:none;font-weight:600;padding:13px 26px;border-radius:10px;font-size:15px;">
          ${escapeHtml(params.buttonLabel)}
        </a>
      </div>
      ${params.noteHtml}
      <p style="font-size:12px;color:#64748b;word-break:break-all;margin-top:16px;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
        <a href="${safeUrl}">${safeUrl}</a>
      </p>
    `,
    footerText:
      "DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) · NIF 60405779M · C. Lealtad, 12, Esc. A, 1º Izda, 39002 Santander · info@essluxam.com",
  });

  try {
    await transporter.sendMail({
      from: getSenderAddress(username),
      to: params.to,
      replyTo: CLINIC_EMAIL,
      subject: params.subject,
      text: params.plainText,
      html,
    });
    return { sent: true };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Error SMTP desconocido";
    console.error(`[${params.logTag} ERROR]`, errorMsg);
    return { sent: false, error: errorMsg };
  }
}

export async function sendPasswordRecoveryEmail(params: {
  email: string;
  resetUrl: string;
}): Promise<{ sent: boolean; error?: string }> {
  return sendAuthActionEmail({
    to: params.email,
    subject: "Restablece tu contraseña — Essentia Lux",
    headerTitle: "Restablecer contraseña",
    headerSubtitle: "Essentia Lux Aesthetic Medicine · Acceso de clientes",
    badgeText: "Solicitud de recuperación",
    introHtml: `
      <p>Hola,</p>
      <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en <strong>Essentia Lux</strong>. Pulsa el botón siguiente para elegir una nueva contraseña:</p>
    `,
    buttonLabel: "Elegir nueva contraseña",
    actionUrl: params.resetUrl,
    noteHtml:
      '<p style="font-size:13px;color:#475569;">Este enlace es de un solo uso y caduca tras unos minutos. Si solicitaste varios correos seguidos, utiliza únicamente el del último correo recibido. Si no solicitaste este cambio, puedes ignorar este mensaje de forma segura.</p>',
    plainText: `Restablece tu contraseña de Essentia Lux accediendo al siguiente enlace:\n\n${params.resetUrl}\n\nEste enlace es de un solo uso; si solicitaste varios correos seguidos, utiliza el último recibido. Si no solicitaste este cambio, ignora este correo.`,
    logTag: "AUTH RECOVERY EMAIL",
  });
}

export async function sendSignupConfirmationEmail(params: {
  email: string;
  fullName?: string | null;
  confirmUrl: string;
}): Promise<{ sent: boolean; error?: string }> {
  const greeting = params.fullName ? ` ${escapeHtml(params.fullName)}` : "";
  return sendAuthActionEmail({
    to: params.email,
    subject: "Confirma tu cuenta — Essentia Lux",
    headerTitle: "Bienvenido a Essentia Lux",
    headerSubtitle: "Essentia Lux Aesthetic Medicine · Tienda Online",
    badgeText: "Confirmación de registro",
    introHtml: `
      <p>Hola${greeting},</p>
      <p>Gracias por registrarte en <strong>Essentia Lux Aesthetic Medicine</strong>. Para activar tu cuenta y acceder a tu perfil y pedidos, confirma tu correo electrónico:</p>
    `,
    buttonLabel: "Confirmar mi cuenta",
    actionUrl: params.confirmUrl,
    noteHtml:
      '<p style="font-size:13px;color:#475569;">Si no creaste esta cuenta, puedes ignorar este mensaje.</p>',
    plainText: `Confirma tu cuenta de Essentia Lux accediendo a este enlace:\n\n${params.confirmUrl}\n\nSi no te registraste en nuestra web, ignora este correo.`,
    logTag: "AUTH SIGNUP EMAIL",
  });
}
