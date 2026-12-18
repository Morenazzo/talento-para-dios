/**
 * Talento para Dios — Receptor de postulaciones, Convocatoria 2027.
 *
 * CÓMO INSTALARLO (una sola vez, ~5 minutos):
 * 1. Crea una hoja de cálculo en Google Sheets (ej. "Postulaciones 2027").
 * 2. En la hoja: Extensiones → Apps Script.
 * 3. Borra el contenido del editor y pega este archivo completo. Guarda.
 * 4. Botón "Implementar" → "Nueva implementación" → tipo "Aplicación web":
 *      - Ejecutar como: Tú (tu cuenta)
 *      - Quién tiene acceso: Cualquier usuario
 *    → Implementar → autoriza los permisos → copia la "URL de la aplicación web"
 *      (termina en /exec).
 * 5. En Vercel → tu proyecto → Settings → Environment Variables agrega:
 *      Nombre:  POSTULACIONES_WEBHOOK_URL
 *      Valor:   (la URL /exec que copiaste)
 *      Entorno: Production
 *    Guarda y haz "Redeploy" del último deployment.
 * 6. En config/evento.ts cambia `inscripcion.modo` a "abierta".
 *
 * ⚠️ La URL /exec funciona como contraseña: no la publiques ni la subas al repo.
 */

var NOMBRE_HOJA = "Postulaciones 2027";

var COLUMNAS = [
  "fecha",
  "nombreBanda",
  "ciudad",
  "origen",
  "compromisoViaje",
  "presentacion",
  "redes",
  "contactoNombre",
  "whatsapp",
  "correo",
  "numIntegrantes",
  "integrantes",
  "c1Titulo",
  "c1Autoria",
  "c1Duracion",
  "c1Pistas",
  "c1PistasDetalle",
  "c2Tipo",
  "c2Titulo",
  "c2Autoria",
  "c2Duracion",
  "c2Pistas",
  "c2PistasDetalle",
  "enlaceCarpeta",
  "carpetaAbre",
  "confVivo",
  "confIntegrantes",
  "confContacto",
  "aceptaPrivacidad",
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var datos = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var hoja = ss.getSheetByName(NOMBRE_HOJA) || ss.insertSheet(NOMBRE_HOJA);

    if (hoja.getLastRow() === 0) {
      hoja.appendRow(COLUMNAS);
      hoja.setFrozenRows(1);
    }

    hoja.appendRow(
      COLUMNAS.map(function (col) {
        if (col === "fecha") return new Date();
        var valor = datos[col];
        if (valor === undefined || valor === null) return "";
        var texto = String(valor);
        // Evita que una celda se interprete como fórmula (=, +, -, @).
        return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
      })
    );

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
