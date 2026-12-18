import { NextResponse } from "next/server";
import { convocatoria2027, inscripcionVigente } from "@/config/evento";
import { CAMPOS_POSTULACION, validarPostulacion } from "@/lib/postulacion";

/**
 * Postulaciones a la Convocatoria 2027.
 *
 * Según `convocatoria2027.inscripcion.modo`:
 *  - "proximamente": no recibe nada (410).
 *  - "vista-previa": valida igual que en producción pero NO reenvía ni guarda
 *    nada (ni siquiera en logs): es para revisar el formulario con el equipo.
 *  - "abierta": reenvía cada postulación a Google Sheets con un webhook de
 *    Apps Script (docs/apps-script-postulaciones-2027.gs). La URL vive en la
 *    variable de entorno POSTULACIONES_WEBHOOK_URL (Vercel → Settings →
 *    Environment Variables); funciona como contraseña, nunca en el repo.
 *
 * ⚠️ Datos personales (WhatsApp, correo, integrantes): tratar conforme a la
 * LFPDPPP (pendiente publicar el aviso de privacidad).
 */
export async function POST(request: Request) {
  const { modo } = convocatoria2027.inscripcion;

  if (modo === "proximamente") {
    return NextResponse.json(
      { error: "La inscripción todavía no está abierta." },
      { status: 410 }
    );
  }

  // Con fecha de cierre: después de ese día ya no se aceptan postulaciones.
  if (modo === "abierta" && !inscripcionVigente()) {
    return NextResponse.json({ error: "La inscripción ya cerró." }, { status: 410 });
  }

  const datos = await request.json().catch(() => null);
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
  }

  // Trampa para bots: si el campo oculto viene lleno, se responde "ok" sin guardar.
  if (String(datos.sitioWeb ?? "").trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const faltantes = validarPostulacion(datos);
  if (faltantes.length > 0) {
    return NextResponse.json(
      { error: "Faltan campos obligatorios.", faltantes },
      { status: 400 }
    );
  }

  if (modo === "vista-previa") {
    return NextResponse.json({ ok: true, vistaPrevia: true });
  }

  const webhook = process.env.POSTULACIONES_WEBHOOK_URL;
  if (!webhook) {
    // Sin destino configurado: fallar visiblemente en vez de perder datos.
    console.error(
      "POSTULACIONES_WEBHOOK_URL no está configurada — postulación rechazada."
    );
    return NextResponse.json(
      { error: "El registro no está disponible temporalmente. Intenta más tarde." },
      { status: 503 }
    );
  }

  // Solo se reenvían los campos conocidos y con un tope de largo.
  const limpio: Record<string, string> = {};
  for (const campo of CAMPOS_POSTULACION) {
    if (datos[campo] !== undefined) limpio[campo] = String(datos[campo]).slice(0, 4000);
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(limpio),
      // Apps Script responde con una redirección a googleusercontent.
      redirect: "follow",
    });
    const cuerpo = await res.json().catch(() => null);
    if (!res.ok || !cuerpo?.ok) {
      throw new Error(`Webhook respondió ${res.status}`);
    }
  } catch (err) {
    console.error("Error reenviando postulación a Google Sheets:", err);
    return NextResponse.json(
      { error: "No pudimos registrar la postulación. Intenta de nuevo." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
