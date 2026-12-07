// Cargar variables de entorno PRIMERO
require('dotenv').config();

const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const moment = require('moment-timezone');

// Importar módulos locales
const GoogleCalendar = require('./services/googleCalendar');
const GoogleSheet = require('./services/googleSheets');
const { sendEmail } = require('./services/sendEmail');
const { getGoogleReviews } = require('./services/googleReviews');

const app = express();
const PORT = process.env.PORT || 8000;

app.disable('x-powered-by');

// Desactivado por defecto tras la migración de reservas a Doctoralia.
// Para reactivar algún endpoint legado en Render sería imprescindible definir
// LEGACY_API_ENABLED=true y BACKEND_API_KEY en el entorno.
const LEGACY_API_ENABLED = process.env.LEGACY_API_ENABLED === 'true';

const corsOptions = {
  origin: [
    'http://localhost:3000',
    'https://essentia-lux.vercel.app',
    'https://www.essluxam.com',
    'https://essluxam.com'
  ],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '64kb' }));

const CALENDAR_ID = {
  "Dra. Catalina Tenjo": process.env.CALENDAR_ID || "centromedicoessentialux@gmail.com"
};
const TIMEZONE = "Europe/Madrid";
const SHEET_ID = process.env.GOOGLE_SHEET_ID;
const SHEET_CITAS = "citas";
const HORAS_DISPONIBLES = [
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30"
];

function getGoogleCredentialsFromEnv() {
  return {
    type: process.env.GOOGLE_TYPE,
    project_id: process.env.GOOGLE_PROJECT_ID,
    private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
    private_key: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    client_id: process.env.GOOGLE_CLIENT_ID,
    auth_uri: process.env.GOOGLE_AUTH_URI,
    token_uri: process.env.GOOGLE_TOKEN_URI,
    auth_provider_x509_cert_url: process.env.GOOGLE_AUTH_PROVIDER_X509_CERT_URL,
    client_x509_cert_url: process.env.GOOGLE_CLIENT_X509_CERT_URL,
  };
}

/**
 * Bloquea el acceso público no autorizado a endpoints legados de citas, sheets y diagnóstico.
 */
function requireLegacyAccess(req, res, next) {
  if (!LEGACY_API_ENABLED) {
    return res.status(410).json({
      error: "Servicio legado desactivado. Las citas de Essentia Lux se gestionan vía Doctoralia en https://www.essluxam.com."
    });
  }

  const configuredKey = process.env.BACKEND_API_KEY || '';
  if (!configuredKey) {
    return res.status(503).json({
      error: "Acceso bloqueado: BACKEND_API_KEY no configurada."
    });
  }

  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const providedKey = (req.headers['x-api-key'] || bearer || '').toString().trim();

  const expectedBuf = Buffer.from(configuredKey, 'utf8');
  const providedBuf = Buffer.from(providedKey, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return res.status(401).json({ error: "No autorizado." });
  }

  return next();
}

// Estado mínimo sin exposición de datos sensibles ni rutas internas
app.get('/', (req, res) => {
  res.json({
    service: "Essentia Lux Legacy API",
    active: LEGACY_API_ENABLED,
    notice: LEGACY_API_ENABLED
      ? "Modo legado autenticado activo"
      : "Servicio legado cerrado; reservas gestionadas en Doctoralia"
  });
});

// Endpoints de reseñas retirados permanentemente por normativa sanitaria (Decreto 4/2020 Cantabria)
app.all('/resenas', (req, res) => {
  res.status(410).json({
    error: "Endpoint de reseñas retirado permanentemente por normativa de publicidad sanitaria."
  });
});

app.get('/horas-disponibles', requireLegacyAccess, async (req, res) => {
  try {
    const { fecha, empleado } = req.query;
    if (!fecha || !empleado) {
      return res.status(400).json({ error: "Fecha y empleado son requeridos" });
    }

    const fechaObj = moment.tz(fecha, TIMEZONE);
    if (fechaObj.day() === 0 || fechaObj.day() === 6) {
      return res.json(["No disponible"]);
    }

    const calendarId = CALENDAR_ID[empleado];
    if (!calendarId) {
      return res.status(400).json({ error: "Empleado inválido" });
    }

    const creds = getGoogleCredentialsFromEnv();
    const calendar = new GoogleCalendar(creds, calendarId);

    const hoy = moment.tz(TIMEZONE);
    const ahora = hoy.format('HH:mm');

    let horasValidas = [...HORAS_DISPONIBLES];
    if (fechaObj.isSame(hoy, 'day')) {
      horasValidas = HORAS_DISPONIBLES.filter(hora => hora > ahora);
    } else if (fechaObj.isBefore(hoy, 'day')) {
      horasValidas = [];
    }

    const horasOcupadas = await calendar.getStartTimes(fecha);
    const horasDisponibles = horasValidas.filter(hora => !horasOcupadas.includes(hora));

    res.json(horasDisponibles.length > 0 ? horasDisponibles : ["No hay disponibilidad"]);
  } catch (error) {
    console.error('❌ Error obteniendo horas disponibles:', error);
    res.status(500).json({ error: "Error interno al consultar disponibilidad" });
  }
});

app.post('/reservar', requireLegacyAccess, async (req, res) => {
  try {
    const { nombre, email, celular, servicio, empleado, fecha, hora, nota = "" } = req.body;
    if (!nombre || !email || !celular || !servicio || !empleado || !fecha || !hora) {
      return res.status(400).json({ error: "Todos los campos son requeridos" });
    }

    const calendarId = CALENDAR_ID[empleado];
    if (!calendarId) return res.status(400).json({ error: "Empleado inválido" });

    const startDt = moment.tz(`${fecha} ${hora}`, "YYYY-MM-DD HH:mm", TIMEZONE);
    const endDt = startDt.clone().add(30, 'minutes');

    const creds = getGoogleCredentialsFromEnv();
    const calendar = new GoogleCalendar(creds, calendarId);

    await calendar.createEvent(
      `${servicio} - ${nombre}`,
      startDt.toISOString(),
      endDt.toISOString(),
      TIMEZONE,
      null,
      nota
    );

    let celularFormatted = celular.toString().trim();
    if (!celularFormatted.startsWith('+')) {
      celularFormatted = '+34' + celularFormatted.replace(/^0+/, '');
    }

    let correoEnviado = false;
    try {
      await sendEmail(email, nombre, fecha, hora, servicio, empleado);
      correoEnviado = true;
    } catch (e) {
      console.error("❌ Error al enviar correo:", e.message);
    }

    try {
      let precio = "";
      if (servicio.includes("€")) {
        const match = servicio.match(/€\s*(\d+)/);
        precio = match ? match[1] : "";
      }

      const datos = [
        nombre, celularFormatted, email,
        fecha, hora, servicio, empleado, nota, precio
      ];

      const sheet = new GoogleSheet(SHEET_ID, SHEET_CITAS, creds);
      if (await sheet.testConnection()) {
        await sheet.appendData([datos]);
      }
    } catch (e) {
      console.error("❌ Error guardando en sheets:", e.message);
    }

    res.json({
      ok: true,
      correo_enviado: correoEnviado,
      mensaje: "✅ Tu cita fue reservada con éxito."
    });
  } catch (error) {
    console.error("❌ ERROR RESERVA:", error.message);
    res.status(500).json({ error: "No se pudo procesar la reserva" });
  }
});

app.get('/google-reviews', requireLegacyAccess, async (req, res) => {
  try {
    const reviews = await getGoogleReviews();
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Error al consultar reseñas" });
  }
});

app.get('/test-connection', requireLegacyAccess, async (req, res) => {
  try {
    const creds = getGoogleCredentialsFromEnv();
    const sheet = new GoogleSheet(SHEET_ID, SHEET_CITAS, creds);
    const conexionOk = await sheet.testConnection();

    res.json({
      success: conexionOk,
      message: conexionOk ? 'Conexión exitosa con Google Sheets' : 'Error de conexión'
    });
  } catch {
    res.status(500).json({ success: false, message: 'Error de conexión' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor legado escuchando en puerto ${PORT} (LEGACY_API_ENABLED=${LEGACY_API_ENABLED})`);
});

module.exports = app;
