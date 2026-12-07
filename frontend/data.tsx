import Image from "next/image";
import type { ReactNode } from "react";
import { CodeSquare, HomeIcon, ShoppingBag } from "lucide-react";
import { FaWhatsapp, FaInstagram, FaLinkedin } from "react-icons/fa";
import { STORE_ENABLED, DOCTORALIA_REVIEWS_URL } from "@/config/features";

export const itemsNavbar = [
  {
    id: 1,
    title: "INICIO",
    icon: <HomeIcon size={35} color="#4A4A4A" strokeWidth={1} />,
    link: "/",
  },
  // "Sobre Nosotros" ya no está en el menú: su texto de presentación abre
  // ahora la página de inicio. La página sigue existiendo (equipo, mapa,
  // horarios) y se enlaza desde ahí.
  {
    id: 3,
    title: "SERVICIOS",
    icon: <CodeSquare size={35} color="#4A4A4A" strokeWidth={1} />,
    link: "/servicios",
  },
  // "Reservar Cita" ya no vive en el menú: se llega a ella desde el botón
  // "Reservar Cita" de cada servicio, que es donde el usuario decide de verdad.
  // La entrada "Tienda" solo aparece cuando STORE_ENABLED está activo.
  ...(STORE_ENABLED
    ? [
        {
          id: 6,
          title: "TIENDA",
          icon: <ShoppingBag size={35} color="#4A4A4A" strokeWidth={1} />,
          link: "/tienda",
        },
      ]
    : []),
];

// data/data.ts
// Promociones del panel animado de la página de inicio.
// Para cambiar la promoción basta con editar esta lista: el panel las va
// rotando solo y se adapta a cuántas haya.
//
// Campos opcionales:
//   cabecera → título del panel ("Promociones" si no se indica).
//   ofertas  → lista de tratamientos con precio, en bloque destacado.
//   aviso    → línea de urgencia bajo las ofertas.
//   activa   → si es false, la promoción queda oculta sin borrarla.
export interface Promocion {
  id: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  cta: string;
  link: string;
  cabecera?: string;
  ofertas?: { nombre: string; precio: string }[];
  aviso?: string;
  activa?: boolean;
}

export const promociones: Promocion[] = [
  {
    id: "NOVIEMBRE",
    activa: false,
    cabecera: "CAMPAÑA DEL MES",
    etiqueta: "NOVIEMBRE",
    titulo: "El preludio perfecto para deslumbrar en las próximas fiestas comienza hoy.",
    descripcion:
      "Antes de los compromisos de fin de año, tu rostro y tu piel merecen prepararse para brillar con luz propia. Por ello, hemos rediseñado el Black Friday para ofrecerte nuestra campaña más exclusiva del año.",
    ofertas: [
      {
        nombre: "Haz que tu dinero rinda al adquirirlos o reservarlos durante el mes de noviembre.",
        precio: "un 30% más en todos nuestros productos y procedimientos médico-estéticos",
      },
      {
        nombre: "Mirada Radiante (10 sesiones de Carboxiterapia facial, peeling periocular, 1 contorno ocular Naqua)",
        precio: "485 €",
      },
      {
        nombre: "Peeling químico facial, más cuello o escote o manos (incluye diagnóstico personalizado, mascarilla regeneradora y protección solar)",
        precio: "120 €",
      },
    ],
    aviso: "Campaña exclusiva. Beneficio no combinable con otras promociones o programas de tratamiento integrales.",
    cta: "Agenda tu cita en noviembre",
    link: "/separar-cita",
  },
  // La categoría de Protocolos Integrales ahora cuenta con su propio escaparate
  // editorial (ProtocolosIntegralesShowcase.tsx) sincronizado con config/protocolos.ts.
];
// data.ts o data.tsx



export interface SocialNetworkItem {
  id: number;
  name: string;
  logo: ReactNode;
  src: string;
  isImageBadge?: boolean;
}

export const socialNetworks: SocialNetworkItem[] = [
  {
    id: 1,
    name: "WhatsApp",
    logo: <FaWhatsapp size={36} />,
    src: "https://wa.me/34691589789",
  },
  {
    id: 2,
    name: "Instagram",
    logo: <FaInstagram size={36} />,
    src: "https://www.instagram.com/essentialux_am",
  },
  {
    id: 3,
    name: "LinkedIn",
    logo: <FaLinkedin size={36} />,
    src: "https://linkedin.com/in/dracatalinatenjo",
  },
  {
    id: 4,
    name: "Opiniones en Doctoralia",
    isImageBadge: true,
    logo: (
      <Image
        src="/doctoralia-logo.png"
        alt="Opiniones en Doctoralia"
        width={617}
        height={324}
        className="h-full w-auto object-contain scale-[1.45]"
      />
    ),
    src: DOCTORALIA_REVIEWS_URL,
  },
];

export const introductionData = {
  tituloPrincipal: "Sobre Nosotros",
  frases: [
    "Bienvenido a Essentia Lux Aesthetic Medicine",
    "Tu belleza natural, nuestro compromiso",
    "Tratamientos médico estéticos personalizados",
  ],
  descripcion: `En Essentia Lux Aesthetic Medicine, resaltamos tu belleza natural a través de tratamientos medico-estéticos avanzados y personalizados a tus necesidades. Nos enorgullece ofrecer un espacio donde la ciencia médica, la tecnología de vanguardia y el bienestar se encuentran para brindar resultados visibles y armoniosos.`,
  mision: `Brindar servicios de medicina estética de alta calidad que promuevan la salud, la autoestima y el bienestar integral de nuestros pacientes, mediante una atención personalizada y el uso de tecnología de última generación.`,
  vision: `Ser el centro de referencia en estética médica de la región, reconocido por la excelencia en los resultados, la ética profesional y la innovación constante.`,
  fraseInspiradora: "✨ Cuidamos tu belleza con alma y precisión",
  mapaImagen: "/maps.PNG",
  direccion: "📍 Estamos ubicados en: Centro Medico Lealtad. C. Lealtad, 12, Esc A 1º Izda, 39002 Santander, Cantabria, España",
  mapasUrl: "https://maps.app.goo.gl/7TUJGhKyb4K1Fwfj9",
  equipoTitulo: "⚕️ Dirección Médica & Titular",
  equipoDescripcion: `Dra. Diana Catalina Tenjo Marroquín · N.º Col. 390860228`,
  equipoNombre: "Dra. Diana Catalina Tenjo Marroquín",
  equipoDetalles: `Licenciada en Medicina y Cirugía, con homologación oficial para ejercer la profesión médica en España de fecha 02/09/2020, y Máster en Medicina Estética por la UCAM Universidad Católica San Antonio de Murcia.

  Colegiada n.º 390860228 en el Colegio Oficial de Médicos de Cantabria. Desarrolla su actividad clínica en Centro Médico Lealtad (Registro Sanitario 06/2025/04211, autorizado por la Consejería de Salud del Gobierno de Cantabria) aplicando medicina estética y regenerativa basada en la valoración médica individualizada, el cumplimiento del Código de Deontología Médica y el rigor anatómico.`,
  equipoRegistroSanitario: "06/2025/04211 · Centro Médico Lealtad (Consejería de Salud de Cantabria)",
  equipoColegio: "Colegio Oficial de Médicos de Cantabria · N.º 390860228",
  equipoUcamUrl: "https://www.ucam.edu/",
  horariosTitulo: "🕒 Horarios de apertura",
  horarios: ["Lunes a Viernes: 10:00 - 19:30", "Sábado y Domingo: Cerrado"],
  contactoTitulo: "📞 Contáctanos",
  whatsapp: {
    numero: "+34 691 58 97 89",
    url: "https://wa.me/34691589789",
    icono: "https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg",
  },
  instagram: {
    url: "https://www.instagram.com/essentialux_am",
    icono: "https://cdn-icons-png.flaticon.com/512/2111/2111463.png",
  },
  disponibilidad: "Atención personalizada y horarios flexibles para ti.",
};

// src/data/index.ts
export const avisoLegal = `
<div class="legal-document">
  <div class="document-header">
    <h1 class="document-title">📋 Aviso Legal</h1>
    <div class="last-updated">
      <span class="update-badge">Última actualización: 07/12/2026</span>
    </div>
  </div>

  <div class="content-wrapper">
    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">1.</span>
        <span class="section-text">Información general (LSSICE)</span>
      </h2>
      <div class="section-content">
        <p class="intro-text">De conformidad con el artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y del Comercio Electrónico, se facilitan los datos de identificación del prestador del servicio:</p>
        
        <p><strong>🏥 Titular:</strong> DIANA CATALINA TENJO MARROQUIN (nombre comercial: Essentia Lux Aesthetic Medicine)</p>
        <p><strong>🪪 NIF:</strong> 60405779M</p>
        <p><strong>🩺 Registro Sanitario:</strong> 06/2025/04211 — Centro Médico Lealtad (Registro de Centros, Servicios y Establecimientos Sanitarios autorizado por la Consejería de Salud del Gobierno de Cantabria)</p>
        <p><strong>⚕️ Colegio Profesional y N.º de Colegiada:</strong> Colegio Oficial de Médicos de Cantabria · N.º de colegiada: 390860228</p>
        <p><strong>🎓 Titulación académica oficial:</strong> Licenciada en Medicina y Cirugía (homologación oficial para ejercer la profesión médica en España de fecha 02/09/2020). Máster en Medicina Estética por la <a href="https://www.ucam.edu/" target="_blank" rel="noopener noreferrer" class="website-link">UCAM Universidad Católica San Antonio de Murcia</a>.</p>
        <p><strong>📜 Normas profesionales aplicables:</strong> Código de Deontología Médica de la Organización Médica Colegial (OMC), Ley 44/2003 (LOPS), Real Decreto 1907/1996, Real Decreto Legislativo 1/2015 y Decreto 4/2020 de Cantabria sobre publicidad sanitaria.</p>
        <p><strong>📍 Domicilio profesional:</strong> Centro Médico Lealtad, C. Lealtad, 12, Esc. A, 1º Izda, 39002 – Santander (Cantabria), España</p>
        <p><strong>📞 Teléfono:</strong> +34 691 58 97 89</p>
        <p><strong>📧 Correo electrónico:</strong> <span class="contact-email">info@essluxam.com</span></p>
        <p><strong>🌐 Sitio web:</strong> <a href="https://www.essluxam.com/" target="_blank" class="website-link">https://www.essluxam.com/</a></p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">2.</span>
        <span class="section-text">Objeto del sitio</span>
      </h2>
      <div class="section-content">
        <div class="highlight-box">
          <p>El sitio web proporciona información corporativa y divulgativa sobre medicina estética, tratamientos y servicios de Essentia Lux Aesthetic Medicine, bajo la titularidad de DIANA CATALINA TENJO MARROQUIN. La información publicada tiene carácter orientativo y no constituye asesoramiento médico ni oferta vinculante; cualquier tratamiento requiere valoración clínica personalizada en consulta por personal cualificado.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">3.</span>
        <span class="section-text">Condiciones de uso</span>
      </h2>
      <div class="section-content">
        <p>El acceso y la navegación implican la aceptación de este Aviso Legal y, en su caso, de la Política de Privacidad y la Política de Cookies. El usuario se compromete a realizar un uso diligente y lícito del sitio, a no introducir contenidos ofensivos o ilícitos, y a no intentar vulnerar medidas de seguridad.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">4.</span>
        <span class="section-text">Propiedad intelectual e industrial</span>
      </h2>
      <div class="section-content">
        <p>Salvo indicación en contrario, los contenidos (textos, imágenes, logotipos, diseño, combinaciones de colores, código, etc.) son titularidad de DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) o se utilizan con autorización/licencia. Queda prohibida su reproducción, distribución, comunicación pública, transformación o cualquier uso no autorizado. Las marcas y signos distintivos de terceros que puedan aparecer pertenecen a sus respectivos titulares y su exhibición no confiere licencia alguna.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">5.</span>
        <span class="section-text">Enlaces externos</span>
      </h2>
      <div class="section-content">
        <p>Este sitio puede incluir enlaces a páginas de terceros. DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) no controla dichos contenidos y no asume responsabilidad por la información, materiales o cualquier resultado derivado del acceso a esos sitios.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">6.</span>
        <span class="section-text">Responsabilidad</span>
      </h2>
      <div class="section-content">
        <div class="warning-box">
          <p>Aunque se procura mantener la información actualizada y exacta, no se garantiza la ausencia de errores u omisiones. DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) no será responsable por interrupciones de servicio, fallos técnicos, o por el uso que los usuarios hagan de la información publicada. Las decisiones clínicas deben tomarse tras consulta presencial y evaluación profesional.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">7.</span>
        <span class="section-text">Datos personales</span>
      </h2>
      <div class="section-content">
        <p>Si para acceder a determinados apartados o para solicitar información fueran necesarios datos personales, éstos se tratarán conforme a lo previsto en la Política de Privacidad. El usuario podrá ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad enviando una solicitud a <span class="contact-email">info@essluxam.com</span>, en los términos previstos por la normativa aplicable.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">8.</span>
        <span class="section-text">Cookies</span>
      </h2>
      <div class="section-content">
        <p>El sitio utiliza cookies técnicas necesarias y, únicamente tras el consentimiento expreso del usuario, cookies analíticas. La información detallada sobre tipos de cookies y su gestión está disponible en la Política de Cookies.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">9.</span>
        <span class="section-text">Comunicaciones comerciales</span>
      </h2>
      <div class="section-content">
        <p>Sólo se enviarán comunicaciones por medios electrónicos cuando exista base jurídica (p. ej., consentimiento o relación contractual previa) y con mecanismos sencillos para darse de baja.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">10.</span>
        <span class="section-text">Menores</span>
      </h2>
      <div class="section-content">
        <div class="info-box">
          <span class="info-icon">👶</span>
          <p>Los contenidos no están dirigidos a menores de 14 años. En caso de que se detecte el registro o envío de datos por menores sin autorización, se procederá a su eliminación.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">11.</span>
        <span class="section-text">Ámbito sanitario</span>
      </h2>
      <div class="section-content">
        <div class="medical-notice">
          <span class="info-icon">⚕️</span>
          <p>Todos los procedimientos médico-estéticos requieren indicación y valoración clínica individualizada por médico habilitado en el centro autorizado (Registro Sanitario 06/2025/04211), conforme al Código de Deontología Médica, Real Decreto 1907/1996, el Real Decreto Legislativo 1/2015 y el Decreto 4/2020 de Cantabria. Esta web no publicita medicamentos sujetos a prescripción médica ni garantiza resultados uniformes, ya que la respuesta terapéutica varía según cada paciente.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">12.</span>
        <span class="section-text">Legislación aplicable y jurisdicción</span>
      </h2>
      <div class="section-content">
        <p>Este Aviso Legal se rige por la legislación española. Para cualquier controversia, las partes se someten a los Juzgados y Tribunales de Santander (Cantabria), salvo que la normativa de consumidores y usuarios disponga otro fuero imperativo.</p>
      </div>
    </section>
  </div>

  <style>
    .legal-document {
      max-width: 800px;
      margin: 0 auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      color: #2c3e50;
      background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f4 100%);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    }

    .document-header {
      background: linear-gradient(135deg, #AF7E44 0%, #6A806C 100%);
      color: white;
      padding: 30px 25px;
      text-align: center;
      position: relative;
    }

    .document-title {
      font-size: 2.2rem;
      margin: 0 0 12px 0;
      font-weight: 700;
    }

    .update-badge {
      background: rgba(255, 255, 255, 0.15);
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .content-wrapper {
      padding: 20px;
    }

    .legal-section {
      margin-bottom: 12px;
      background: white;
      border-radius: 10px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(0, 0, 0, 0.02);
      transition: all 0.2s ease;
    }

    .legal-section:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
      transform: translateY(-1px);
    }

    .section-title {
      display: flex;
      align-items: center;
      margin: 0 0 10px 0;
      font-size: 1.2rem;
      font-weight: 600;
      color: #2c3e50;
    }

    .section-number {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      margin-right: 10px;
      flex-shrink: 0;
      font-size: 0.8rem;
    }

    .section-content {
      font-size: 0.9rem;
      color: #555;
      line-height: 1.4;
    }

    .section-content p {
      margin-bottom: 8px;
    }

    .section-content p:last-child {
      margin-bottom: 0;
    }

    .intro-text {
      margin-bottom: 12px;
      font-style: italic;
      color: #666;
      font-size: 0.85rem;
    }

    .website-link {
      color: #6A806C;
      text-decoration: none;
      font-weight: 600;
      border-bottom: 1px solid transparent;
      transition: border-bottom 0.2s ease;
    }

    .website-link:hover {
      border-bottom: 1px solid #6A806C;
    }

    .highlight-box {
      background: linear-gradient(135deg, rgba(175, 126, 68, 0.08), rgba(175, 126, 68, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #AF7E44;
    }

    .warning-box {
      background: linear-gradient(135deg, rgba(255, 193, 7, 0.08), rgba(255, 193, 7, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #ffc107;
      color: #856404;
    }

    .info-box {
      background: linear-gradient(135deg, rgba(106, 128, 108, 0.08), rgba(106, 128, 108, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #6A806C;
      color: #495057;
      display: flex;
      align-items: flex-start;
    }

    .medical-notice {
      background: linear-gradient(135deg, rgba(40, 167, 69, 0.08), rgba(40, 167, 69, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #28a745;
      color: #155724;
      display: flex;
      align-items: flex-start;
    }

    .info-icon {
      font-size: 1.2rem;
      margin-right: 8px;
      flex-shrink: 0;
    }

    .contact-email {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.85rem;
    }

    .contact-footer {
      text-align: center;
      margin-top: 20px;
      padding: 16px;
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }

    .contact-info {
      font-size: 0.95rem;
      font-weight: 500;
    }

    .contact-label {
      margin-right: 6px;
      color: #666;
    }

    @media (max-width: 768px) {
      .legal-document {
        margin: 8px;
        border-radius: 12px;
      }
      
      .document-header {
        padding: 25px 20px;
      }
      
      .document-title {
        font-size: 1.8rem;
      }
      
      .content-wrapper {
        padding: 15px;
      }
      
      .legal-section {
        padding: 14px;
        margin-bottom: 10px;
      }
      
      .section-title {
        font-size: 1.1rem;
      }
      
      .section-number {
        width: 22px;
        height: 22px;
        margin-right: 8px;
      }
    }
  </style>
</div>
`;

export const politicaPrivacidad = `
<div class="legal-document">
  <div class="document-header">
    <h1 class="document-title">🔒 Política de Privacidad</h1>
    <div class="last-updated">
      <span class="update-badge">Última actualización: 07/12/2026</span>
    </div>
  </div>

  <div class="content-wrapper">
    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">1.</span>
        <span class="section-text">Responsable del tratamiento</span>
      </h2>
      <div class="section-content">
        <p><strong>🏥 Titular y Responsable:</strong> DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine)</p>
        <p><strong>🪪 NIF:</strong> 60405779M</p>
        <p><strong>📍 Domicilio profesional:</strong> Centro Médico Lealtad, C. Lealtad, 12, Esc. A, 1º Izda, 39002 – Santander (Cantabria), España</p>
        <p><strong>📞 Teléfono:</strong> +34 691 58 97 89</p>
        <p><strong>📧 Correo electrónico:</strong> <span class="contact-email">info@essluxam.com</span></p>
        <p><strong>🌐 Sitio web:</strong> <a href="https://www.essluxam.com/" target="_blank" class="website-link">https://www.essluxam.com/</a></p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">2.</span>
        <span class="section-text">Finalidad del tratamiento de los datos personales</span>
      </h2>
      <div class="section-content">
        <p class="intro-text">En Essentia Lux Aesthetic Medicine tratamos los datos personales que se recaban a través de este sitio web con las siguientes finalidades:</p>
        
        <div class="purposes-list">
          <div class="purpose-item"><span class="purpose-icon">🤝</span>Mantener la relación comercial y prestar los servicios contratados.</div>
          <div class="purpose-item"><span class="purpose-icon">📅</span>Gestionar citas, consultas y tratamientos estéticos solicitados.</div>
          <div class="purpose-item"><span class="purpose-icon">💬</span>Atender solicitudes de información enviadas a través de los formularios de contacto.</div>
          <div class="purpose-item"><span class="purpose-icon">📧</span>Enviar información comercial y novedades del sector, siempre que exista consentimiento previo.</div>
          <div class="purpose-item"><span class="purpose-icon">📋</span>Cumplir con las obligaciones legales, administrativas y contables de la empresa.</div>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">3.</span>
        <span class="section-text">Conservación de los datos</span>
      </h2>
      <div class="section-content">
        <div class="highlight-box">
          <p>Los datos personales se conservarán mientras se mantenga la relación comercial o hasta que solicites su supresión, así como durante los plazos necesarios para cumplir con obligaciones legales.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">4.</span>
        <span class="section-text">Legitimación</span>
      </h2>
      <div class="section-content">
        <p class="intro-text">El tratamiento de tus datos se basa en:</p>
        
        <div class="legitimacy-list">
          <div class="legitimacy-item"><span class="legitimacy-icon">📄</span>La ejecución de un contrato o solicitud previa de servicios.</div>
          <div class="legitimacy-item"><span class="legitimacy-icon">✅</span>El consentimiento libre, específico e informado del usuario.</div>
          <div class="legitimacy-item"><span class="legitimacy-icon">⚖️</span>El cumplimiento de obligaciones legales aplicables a DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine).</div>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">5.</span>
        <span class="section-text">Destinatarios</span>
      </h2>
      <div class="section-content">
        <div class="info-box">
          <span class="info-icon">🔐</span>
          <p>Los datos no se cederán a terceros, salvo obligación legal o cuando sea necesario para la prestación del servicio (por ejemplo, laboratorios, plataformas de mensajería segura o proveedores técnicos).</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">6.</span>
        <span class="section-text">Derechos de los usuarios</span>
      </h2>
      <div class="section-content">
        <p>Podrás ejercer tus derechos enviando una solicitud a <span class="contact-email">info@essluxam.com</span> o por escrito a la dirección indicada en el punto 1:</p>
        
        <div class="rights-container">
          <div class="rights-list">
            <span class="right-item">🔍 Acceso</span>
            <span class="right-item">✏️ Rectificación</span>
            <span class="right-item">🗑️ Supresión</span>
            <span class="right-item">🚫 Oposición</span>
            <span class="right-item">⏸️ Limitación</span>
            <span class="right-item">📦 Portabilidad</span>
          </div>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">7.</span>
        <span class="section-text">Seguridad de la información</span>
      </h2>
      <div class="section-content">
        <div class="security-box">
          <span class="info-icon">🛡️</span>
          <p>DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) adopta medidas técnicas y organizativas para garantizar la confidencialidad, integridad y disponibilidad de los datos personales, conforme al Reglamento (UE) 2016/679.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">8.</span>
        <span class="section-text">Propiedad intelectual e industrial</span>
      </h2>
      <div class="section-content">
        <p>Los contenidos, imágenes, logotipos, textos y material presente en esta web son propiedad de DIANA CATALINA TENJO MARROQUIN (Essentia Lux Aesthetic Medicine) o se utilizan con autorización, quedando prohibida su reproducción sin permiso expreso.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">9.</span>
        <span class="section-text">Comunicaciones comerciales</span>
      </h2>
      <div class="section-content">
        <div class="marketing-box">
          <span class="info-icon">📱</span>
          <p>Únicamente se enviarán comunicaciones comerciales cuando exista base legal para ello (consentimiento o relación contractual previa). Podrás darte de baja en cualquier momento siguiendo las indicaciones incluidas en cada mensaje.</p>
        </div>
      </div>
    </section>
  </div>

  <style>
    .legal-document {
      max-width: 800px;
      margin: 0 auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      color: #2c3e50;
      background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f4 100%);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    }

    .document-header {
      background: linear-gradient(135deg, #AF7E44 0%, #6A806C 100%);
      color: white;
      padding: 30px 25px;
      text-align: center;
      position: relative;
    }

    .document-title {
      font-size: 2.2rem;
      margin: 0 0 12px 0;
      font-weight: 700;
    }

    .update-badge {
      background: rgba(255, 255, 255, 0.15);
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .content-wrapper {
      padding: 20px;
    }

    .legal-section {
      margin-bottom: 12px;
      background: white;
      border-radius: 10px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(0, 0, 0, 0.02);
      transition: all 0.2s ease;
    }

    .legal-section:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
      transform: translateY(-1px);
    }

    .section-title {
      display: flex;
      align-items: center;
      margin: 0 0 10px 0;
      font-size: 1.2rem;
      font-weight: 600;
      color: #2c3e50;
    }

    .section-number {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      margin-right: 10px;
      flex-shrink: 0;
      font-size: 0.8rem;
    }

    .section-content {
      font-size: 0.9rem;
      color: #555;
      line-height: 1.4;
    }

    .section-content p {
      margin-bottom: 8px;
    }

    .section-content p:last-child {
      margin-bottom: 0;
    }

    .intro-text {
      margin-bottom: 10px;
      font-style: italic;
      color: #666;
      font-size: 0.85rem;
    }

    .website-link {
      color: #6A806C;
      text-decoration: none;
      font-weight: 600;
      border-bottom: 1px solid transparent;
      transition: border-bottom 0.2s ease;
    }

    .website-link:hover {
      border-bottom: 1px solid #6A806C;
    }

    .purposes-list, .legitimacy-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .purpose-item, .legitimacy-item {
      display: flex;
      align-items: center;
      font-size: 0.9rem;
      color: #2c3e50;
    }

    .purpose-icon, .legitimacy-icon {
      font-size: 1rem;
      margin-right: 8px;
      flex-shrink: 0;
    }

    .rights-container {
      margin-top: 8px;
    }

    .rights-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    .right-item {
      padding: 4px 10px;
      background: linear-gradient(135deg, rgba(175, 126, 68, 0.08), rgba(175, 126, 68, 0.04));
      border-radius: 15px;
      font-weight: 600;
      color: #AF7E44;
      font-size: 0.8rem;
      transition: all 0.2s ease;
      cursor: default;
    }

    .right-item:hover {
      transform: scale(1.02);
      box-shadow: 0 2px 6px rgba(175, 126, 68, 0.12);
    }

    .highlight-box {
      background: linear-gradient(135deg, rgba(175, 126, 68, 0.08), rgba(175, 126, 68, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #AF7E44;
    }

    .info-box {
      background: linear-gradient(135deg, rgba(106, 128, 108, 0.08), rgba(106, 128, 108, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #6A806C;
      color: #495057;
      display: flex;
      align-items: flex-start;
    }

    .security-box {
      background: linear-gradient(135deg, rgba(40, 167, 69, 0.08), rgba(40, 167, 69, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #28a745;
      color: #155724;
      display: flex;
      align-items: flex-start;
    }

    .marketing-box {
      background: linear-gradient(135deg, rgba(255, 193, 7, 0.08), rgba(255, 193, 7, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #ffc107;
      color: #856404;
      display: flex;
      align-items: flex-start;
    }

    .info-icon {
      font-size: 1.2rem;
      margin-right: 8px;
      flex-shrink: 0;
    }

    .contact-email {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.85rem;
    }

    @media (max-width: 768px) {
      .legal-document {
        margin: 8px;
        border-radius: 12px;
      }
      
      .document-header {
        padding: 25px 20px;
      }
      
      .document-title {
        font-size: 1.8rem;
      }
      
      .content-wrapper {
        padding: 15px;
      }
      
      .legal-section {
        padding: 14px;
        margin-bottom: 10px;
      }
      
      .section-title {
        font-size: 1.1rem;
      }
      
      .section-number {
        width: 22px;
        height: 22px;
        margin-right: 8px;
      }
      
      .rights-list {
        gap: 6px;
      }
      
      .right-item {
        font-size: 0.75rem;
        padding: 3px 8px;
      }
    }
  </style>
</div>
`;

export const politicaCookies = `
<div class="legal-document">
  <div class="document-header">
    <h1 class="document-title">🍪 Política de Cookies</h1>
    <div class="last-updated">
      <span class="update-badge">Última actualización: 07/12/2026</span>
    </div>
  </div>

  <div class="content-wrapper">
    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">1.</span>
        <span class="section-text">Introducción</span>
      </h2>
      <div class="section-content">
        <div class="intro-banner">
          <p>En <strong>Essentia Lux Aesthetic Medicine</strong> (bajo titularidad de <strong>DIANA CATALINA TENJO MARROQUIN</strong>, NIF <strong>60405779M</strong>) utilizamos cookies con el objetivo de garantizar el correcto funcionamiento de nuestro sitio web <a href="https://www.essluxam.com/" target="_blank" class="website-link">https://www.essluxam.com/</a> y mejorar la experiencia de nuestros usuarios.</p>
          <p>En esta política explicamos qué son las cookies, qué tipos utilizamos y cómo puedes gestionarlas.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">2.</span>
        <span class="section-text">¿Qué son las cookies?</span>
      </h2>
      <div class="section-content">
        <div class="definition-box">
          <div class="cookie-icon">🍪</div>
          <p>Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas ciertas páginas web. Sirven para reconocer tu navegador, recordar tus preferencias o recopilar información estadística sobre tu navegación.</p>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">3.</span>
        <span class="section-text">Tipos de cookies que utilizamos</span>
      </h2>
      <div class="section-content">
        <div class="cookies-grid">
          <div class="cookie-type">
            <div class="cookie-type-header">
              <span class="cookie-type-icon">⚙️</span>
              <h3>Cookies técnicas y necesarias</h3>
            </div>
            <p>Imprescindibles para el funcionamiento básico del sitio, el mantenimiento del carrito de compra, la autenticación de sesión y el almacenamiento de tus preferencias de cookies (exentas de consentimiento conforme al art. 22.2 LSSI-CE).</p>
          </div>
          
          <div class="cookie-type">
            <div class="cookie-type-header">
              <span class="cookie-type-icon">📊</span>
              <h3>Cookies analíticas (Google Analytics)</h3>
            </div>
            <p>Permiten medir la audiencia y uso agregado de la web (identificador G-NQ2FFYDLSW). Permanecen bloqueadas por defecto y solo se activan si otorgas tu consentimiento explícito en el panel inicial o en la configuración.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">4.</span>
        <span class="section-text">Duración de las cookies</span>
      </h2>
      <div class="section-content">
        <p class="intro-text">Según su permanencia, las cookies pueden ser:</p>
        <div class="duration-grid">
          <div class="duration-item">
            <div class="duration-icon">⏱️</div>
            <div class="duration-content">
              <h4>De sesión</h4>
              <p>Se eliminan automáticamente al cerrar el navegador.</p>
            </div>
          </div>
          <div class="duration-item">
            <div class="duration-icon">📅</div>
            <div class="duration-content">
              <h4>Persistentes</h4>
              <p>Permanecen en tu dispositivo durante un tiempo determinado o hasta que las elimines.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">5.</span>
        <span class="section-text">Gestión y eliminación de cookies</span>
      </h2>
      <div class="section-content">
        <div class="management-info">
          <p>Puedes permitir, bloquear o eliminar las cookies instaladas en tu dispositivo mediante la configuración de tu navegador. Ten en cuenta que desactivar ciertas cookies podría afectar al funcionamiento del sitio.</p>
        </div>
        <div class="browsers-grid">
          <a href="http://windows.microsoft.com/es-es/windows-vista/Block-or-allow-cookies" target="_blank" class="browser-link">
            <div class="browser-icon">🌐</div>
            <span>Internet Explorer / Edge</span>
          </a>
          <a href="http://support.mozilla.org/es/kb/impedir-que-los-sitios-web-guarden-sus-preferencia" target="_blank" class="browser-link">
            <div class="browser-icon">🦊</div>
            <span>Mozilla Firefox</span>
          </a>
          <a href="https://support.google.com/accounts/answer/61416?hl=es" target="_blank" class="browser-link">
            <div class="browser-icon">🌈</div>
            <span>Google Chrome</span>
          </a>
          <a href="http://safari.helpmax.net/es/privacidad-y-seguridad/como-gestionar-las-cookies/" target="_blank" class="browser-link">
            <div class="browser-icon">🧭</div>
            <span>Safari</span>
          </a>
          <a href="http://help.opera.com/Linux/10.60/es-ES/cookies.html" target="_blank" class="browser-link">
            <div class="browser-icon">🎭</div>
            <span>Opera</span>
          </a>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">6.</span>
        <span class="section-text">Herramientas adicionales</span>
      </h2>
      <div class="section-content">
        <p>Existen herramientas externas que permiten gestionar el almacenamiento de cookies:</p>
        <div class="tools-grid">
          <a href="https://www.ghostery.com/" target="_blank" class="tool-link">
            <div class="tool-icon">👻</div>
            <div class="tool-content">
              <h4>Ghostery</h4>
              <p>Bloqueador de rastreadores</p>
            </div>
          </a>
          <a href="https://www.youronlinechoices.com/es/" target="_blank" class="tool-link">
            <div class="tool-icon">🎛️</div>
            <div class="tool-content">
              <h4>Your Online Choices</h4>
              <p>Control de publicidad comportamental</p>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">7.</span>
        <span class="section-text">Aceptación, rechazo y revocación del consentimiento</span>
      </h2>
      <div class="section-content">
        <div class="acceptance-info">
          <p>Conforme a la Guía sobre el uso de las cookies de la AEPD y al artículo 22.2 de la LSSI-CE, al acceder a nuestro sitio web se muestra un panel en primera capa que te permite:</p>
          <div class="acceptance-options">
            <div class="option-item">
              <div class="option-icon">✅</div>
              <div class="option-content">
                <h4>Aceptar todas</h4>
                <p>Autorizas el uso de las cookies analíticas además de las técnicas necesarias.</p>
              </div>
            </div>
            <div class="option-item">
              <div class="option-icon">🚫</div>
              <div class="option-content">
                <h4>Rechazar todas</h4>
                <p>Mantiene bloqueadas las cookies analíticas (Google Analytics) al mismo nivel visual que la aceptación. Seguir navegando no implica consentimiento.</p>
              </div>
            </div>
            <div class="option-item">
              <div class="option-icon">⚙️</div>
              <div class="option-content">
                <h4>Configurar preferencias y revocar</h4>
                <p>Puedes activar o desactivar categorías de forma granular en cualquier momento desde el enlace permanente <strong>«Configurar cookies»</strong> disponible en el pie de página (preferencia conservada durante un máximo de 24 meses).</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>

  <style>
    .legal-document {
      max-width: 800px;
      margin: 0 auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      color: #2c3e50;
      background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f4 100%);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    }

    .document-header {
      background: linear-gradient(135deg, #AF7E44 0%, #6A806C 100%);
      color: white;
      padding: 30px 25px;
      text-align: center;
      position: relative;
    }

    .document-title {
      font-size: 2.2rem;
      margin: 0 0 12px 0;
      font-weight: 700;
    }

    .update-badge {
      background: rgba(255, 255, 255, 0.15);
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .content-wrapper {
      padding: 25px 20px;
    }

    .legal-section {
      margin-bottom: 20px;
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      border: 1px solid rgba(0, 0, 0, 0.03);
      transition: all 0.2s ease;
    }

    .legal-section:hover {
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
      transform: translateY(-1px);
    }

    .section-title {
      display: flex;
      align-items: center;
      margin: 0 0 15px 0;
      font-size: 1.3rem;
      font-weight: 600;
      color: #2c3e50;
    }

    .section-number {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      margin-right: 12px;
      flex-shrink: 0;
      font-size: 0.9rem;
    }

    .section-content {
      font-size: 0.95rem;
      color: #555;
      line-height: 1.5;
    }

    .intro-banner {
      background: linear-gradient(135deg, rgba(175, 126, 68, 0.1), rgba(175, 126, 68, 0.05));
      padding: 18px;
      border-radius: 10px;
      border-left: 4px solid #AF7E44;
    }

    .website-link {
      color: #6A806C;
      text-decoration: none;
      font-weight: 600;
      border-bottom: 1px solid transparent;
      transition: border-bottom 0.2s ease;
    }

    .website-link:hover {
      border-bottom: 1px solid #6A806C;
    }

    .definition-box {
      display: flex;
      align-items: flex-start;
      background: linear-gradient(135deg, rgba(255, 193, 7, 0.1), rgba(255, 193, 7, 0.05));
      padding: 18px;
      border-radius: 10px;
      border-left: 4px solid #ffc107;
    }

    .cookie-icon {
      font-size: 2.5rem;
      margin-right: 15px;
      flex-shrink: 0;
    }

    .cookies-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 15px;
    }

    .cookie-type {
      background: linear-gradient(135deg, #f8f9fa, #f1f3f4);
      padding: 16px;
      border-radius: 10px;
      border: 1px solid rgba(0, 0, 0, 0.05);
      transition: all 0.2s ease;
    }

    .cookie-type:hover {
      border-color: #AF7E44;
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(175, 126, 68, 0.1);
    }

    .cookie-type-header {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
    }

    .cookie-type-icon {
      font-size: 1.2rem;
      margin-right: 8px;
    }

    .cookie-type h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #2c3e50;
    }

    .cookie-type p {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }

    .intro-text {
      margin-bottom: 15px;
      font-style: italic;
      color: #666;
      font-size: 0.9rem;
    }

    .duration-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
    }

    .duration-item {
      display: flex;
      align-items: flex-start;
      background: linear-gradient(135deg, rgba(40, 167, 69, 0.1), rgba(40, 167, 69, 0.05));
      padding: 16px;
      border-radius: 10px;
      border-left: 4px solid #28a745;
    }

    .duration-icon {
      font-size: 1.5rem;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .duration-content h4 {
      margin: 0 0 4px 0;
      font-weight: 600;
      color: #155724;
      font-size: 1rem;
    }

    .duration-content p {
      margin: 0;
      color: #2e7d32;
      font-size: 0.9rem;
    }

    .management-info {
      background: linear-gradient(135deg, rgba(106, 128, 108, 0.1), rgba(106, 128, 108, 0.05));
      padding: 18px;
      border-radius: 10px;
      border-left: 4px solid #6A806C;
      margin-bottom: 15px;
      color: #495057;
    }

    .browsers-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
    }

    .browser-link {
      display: flex;
      align-items: center;
      padding: 12px;
      background: white;
      border-radius: 8px;
      text-decoration: none;
      color: #2c3e50;
      font-weight: 500;
      border: 1px solid #e9ecef;
      transition: all 0.2s ease;
      font-size: 0.9rem;
    }

    .browser-link:hover {
      border-color: #AF7E44;
      transform: translateY(-1px);
      box-shadow: 0 3px 10px rgba(175, 126, 68, 0.15);
    }

    .browser-icon {
      font-size: 1.2rem;
      margin-right: 8px;
    }

    .tools-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin-top: 15px;
    }

    .tool-link {
      display: flex;
      align-items: center;
      padding: 16px;
      background: white;
      border-radius: 10px;
      text-decoration: none;
      color: #2c3e50;
      border: 1px solid #e9ecef;
      transition: all 0.2s ease;
    }

    .tool-link:hover {
      border-color: #6A806C;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(106, 128, 108, 0.12);
    }

    .tool-icon {
      font-size: 1.5rem;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .tool-content h4 {
      margin: 0 0 4px 0;
      font-weight: 600;
      color: #2c3e50;
      font-size: 1rem;
    }

    .tool-content p {
      margin: 0;
      color: #666;
      font-size: 0.85rem;
    }

    .acceptance-info {
      background: linear-gradient(135deg, rgba(175, 126, 68, 0.1), rgba(175, 126, 68, 0.05));
      padding: 18px;
      border-radius: 10px;
      border-left: 4px solid #AF7E44;
    }

    .acceptance-options {
      margin-top: 15px;
      display: grid;
      gap: 12px;
    }

    .option-item {
      display: flex;
      align-items: flex-start;
      background: white;
      padding: 16px;
      border-radius: 8px;
      border: 1px solid rgba(175, 126, 68, 0.1);
    }

    .option-icon {
      font-size: 1.2rem;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .option-content h4 {
      margin: 0 0 4px 0;
      font-weight: 600;
      color: #AF7E44;
      font-size: 1rem;
    }

    .option-content p {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }

    @media (max-width: 768px) {
      .legal-document {
        margin: 8px;
        border-radius: 12px;
      }
      
      .document-header {
        padding: 25px 20px;
      }
      
      .document-title {
        font-size: 1.8rem;
      }
      
      .content-wrapper {
        padding: 15px;
      }
      
      .legal-section {
        padding: 16px;
        margin-bottom: 15px;
      }
      
      .section-title {
        font-size: 1.2rem;
      }
      
      .cookies-grid {
        grid-template-columns: 1fr;
      }
      
      .duration-grid, .browsers-grid, .tools-grid {
        grid-template-columns: 1fr;
      }
      
      .cookie-type, .duration-item, .browser-link, .tool-link, .option-item {
        padding: 12px;
      }
    }
  </style>
</div>
`;

export const condicionesVenta = `
<div class="legal-document">
  <div class="document-header">
    <h1 class="document-title">🛍️ Condiciones Generales de Contratación</h1>
    <div class="last-updated">
      <span class="update-badge">Última actualización: 07/12/2026</span>
    </div>
  </div>

  <div class="content-wrapper">
    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">1.</span>
        <span class="section-text">Identificación del vendedor</span>
      </h2>
      <div class="section-content">
        <p class="intro-text">De acuerdo con la Ley 34/2002 (LSSI-CE) y el Real Decreto Legislativo 1/2007 (TRLGDCU), se facilitan los datos identificativos del prestador responsable de la tienda online:</p>
        <p><strong>🏥 Titular:</strong> DIANA CATALINA TENJO MARROQUIN (nombre comercial: Essentia Lux Aesthetic Medicine)</p>
        <p><strong>🪪 NIF:</strong> 60405779M</p>
        <p><strong>🩺 Registro Sanitario:</strong> 06/2025/04211 (Centro Médico Lealtad · Consejería de Salud de Cantabria)</p>
        <p><strong>⚕️ Colegiación Médica:</strong> Colegio Oficial de Médicos de Cantabria · N.º de colegiada: 390860228</p>
        <p><strong>📍 Domicilio profesional:</strong> Centro Médico Lealtad, C. Lealtad, 12, Esc. A, 1º Izda, 39002 – Santander (Cantabria), España</p>
        <p><strong>📞 Teléfono de atención:</strong> +34 691 58 97 89</p>
        <p><strong>📧 Correo electrónico:</strong> <span class="contact-email">info@essluxam.com</span></p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">2.</span>
        <span class="section-text">Objeto y productos ofertados</span>
      </h2>
      <div class="section-content">
        <p>Estas Condiciones Generales regulan la compra online de productos dermocosméticos a través de <a href="https://www.essluxam.com/tienda" class="website-link">https://www.essluxam.com/tienda</a>. Los procedimientos médico-estéticos requieren valoración clínica presencial en consulta y no son objeto de contratación automatizada en la tienda electrónica.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">3.</span>
        <span class="section-text">Proceso de compra y acuse de recibo</span>
      </h2>
      <div class="section-content">
        <p>El contrato se formaliza en castellano siguiendo estos pasos técnicos:</p>
        <p>1. Selección de los productos y unidades deseadas en <strong>/tienda</strong> y revisión en <strong>/carrito</strong> (donde podrás modificar cantidades o introducir un código de descuento válido antes de pagar).</p>
        <p>2. Identificación mediante tu cuenta de usuario en la web y aceptación expresa de estas Condiciones Generales de Contratación y de la Política de Privacidad.</p>
        <p>3. Confirmación mediante el botón <strong>«Pedido con obligación de pago»</strong> y tramitación segura a través de la pasarela <strong>Stripe</strong>, donde indicarás la dirección de entrega y los datos de pago.</p>
        <p>Una vez completado el pago, visualizarás la confirmación inmediata en pantalla y podrás consultar tu historial y detalle de pedido en el apartado <strong>Mi cuenta</strong>, recibiendo confirmación electrónica del pedido dentro del plazo máximo legal de 24 horas.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">4.</span>
        <span class="section-text">Precios, impuestos, gastos de envío y medios de pago</span>
      </h2>
      <div class="section-content">
        <p>Todos los precios se expresan en <strong>euros (€)</strong> e incluyen los impuestos legalmente aplicables según la ficha de cada producto.</p>
        <p><strong>Gastos de envío:</strong> [COMPLETAR: indicar importe de gastos de envío o umbral de envío gratuito]. Cualquier coste adicional aplicable se desglosa expresamente antes de confirmar la operación en la pasarela Stripe.</p>
        <p>El pago se efectúa mediante tarjeta de crédito o débito a través de la plataforma segura <strong>Stripe</strong>, sin que Essentia Lux almacene los datos completos de tu tarjeta.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">5.</span>
        <span class="section-text">Envíos y plazos de entrega</span>
      </h2>
      <div class="section-content">
        <p>Se realizan envíos dentro del territorio español habilitado en la pasarela de compra (con cobertura habitual en Cantabria y resto de España peninsular). El plazo estimado de entrega es de <strong>[COMPLETAR: ej. 24-72 horas laborables]</strong> y, en todo caso, no superará el plazo máximo legal de <strong>30 días naturales</strong> desde la confirmación del pedido.</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">6.</span>
        <span class="section-text">Derecho de desistimiento (14 días naturales)</span>
      </h2>
      <div class="section-content">
        <div class="highlight-box">
          <p><strong>Plazo general:</strong> Dispones de un plazo de <strong>14 días naturales</strong> desde el día en que tú o un tercero por ti indicado (distinto del transportista) recibáis materialmente el producto para desistir del contrato sin necesidad de justificación.</p>
        </div>
        <p style="margin-top: 10px;"><strong>Excepción legal aplicable a cosmética e higiene (art. 103.e del TRLGDCU):</strong> El derecho de desistimiento <strong>no será aplicable</strong> al suministro de bienes precintados que no sean aptos para ser devueltos por razones de protección de la salud o de higiene y que hayan sido desprecintados tras la entrega.</p>
        <p><strong>Cómo ejercerlo:</strong> Envía una comunicación inequívoca antes de que venza el plazo de 14 días al correo <span class="contact-email">info@essluxam.com</span> o por escrito a Centro Médico Lealtad, C. Lealtad, 12, Esc. A, 1º Izda, 39002 – Santander (Cantabria), indicando tu nombre, número de pedido, producto y fecha de recepción.</p>
        <p><strong>Reembolso:</strong> En caso de desistimiento procedente, reembolsaremos los pagos recibidos (incluidos los costes de entrega estándar inicial si los hubiera) sin demora indebida y, en todo caso, en un plazo máximo de <strong>14 días naturales</strong> desde la fecha en que se nos informe de la decisión, utilizando el mismo medio de pago empleado en la compra (pudiendo retener el reembolso hasta recibir los bienes en perfecto estado y sin desprecintar).</p>
      </div>
    </section>

    <section class="legal-section">
      <h2 class="section-title">
        <span class="section-number">7.</span>
        <span class="section-text">Garantía legal, reclamaciones y fuero</span>
      </h2>
      <div class="section-content">
        <p>Los productos cuentan con la <strong>garantía legal de 3 años</strong> por falta de conformidad prevista en el TRLGDCU, así como con atención posventa a través de <span class="contact-email">info@essluxam.com</span> y el teléfono +34 691 58 97 89. Existen hojas de reclamaciones a disposición de los consumidores en el centro físico.</p>
        <p>Estas condiciones se rigen por la legislación española, sometiéndose las partes a los juzgados y tribunales competentes conforme a la normativa vigente en materia de consumidores y usuarios.</p>
      </div>
    </section>
  </div>

  <style>
    .legal-document {
      max-width: 800px;
      margin: 0 auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      color: #2c3e50;
      background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f4 100%);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    }

    .document-header {
      background: linear-gradient(135deg, #AF7E44 0%, #6A806C 100%);
      color: white;
      padding: 30px 25px;
      text-align: center;
      position: relative;
    }

    .document-title {
      font-size: 2.1rem;
      margin: 0 0 12px 0;
      font-weight: 700;
    }

    .update-badge {
      background: rgba(255, 255, 255, 0.15);
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .content-wrapper {
      padding: 20px;
    }

    .legal-section {
      margin-bottom: 12px;
      background: white;
      border-radius: 10px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(0, 0, 0, 0.02);
    }

    .section-title {
      display: flex;
      align-items: center;
      margin: 0 0 10px 0;
      font-size: 1.2rem;
      font-weight: 600;
      color: #2c3e50;
    }

    .section-number {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      margin-right: 10px;
      flex-shrink: 0;
      font-size: 0.8rem;
    }

    .section-content {
      font-size: 0.9rem;
      color: #555;
      line-height: 1.45;
    }

    .section-content p {
      margin-bottom: 8px;
    }

    .section-content p:last-child {
      margin-bottom: 0;
    }

    .intro-text {
      margin-bottom: 12px;
      font-style: italic;
      color: #666;
      font-size: 0.85rem;
    }

    .website-link {
      color: #6A806C;
      text-decoration: none;
      font-weight: 600;
    }

    .highlight-box {
      background: linear-gradient(135deg, rgba(175, 126, 68, 0.08), rgba(175, 126, 68, 0.04));
      padding: 12px;
      border-radius: 8px;
      border-left: 3px solid #AF7E44;
    }

    .contact-email {
      background: linear-gradient(135deg, #AF7E44, #6A806C);
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.85rem;
    }
  </style>
</div>
`;
