/**
 * Formulario de postulación — Convocatoria 2027.
 * Una sola definición de pasos y reglas, compartida por el formulario (navegador)
 * y por /api/postulaciones (servidor), para que ambos validen igual.
 */

export const PASOS_POSTULACION = [
  {
    id: "banda",
    campos: [
      "nombreBanda",
      "ciudad",
      "origen",
      "compromisoViaje",
      "presentacion",
      "redes",
      "contactoNombre",
      "whatsapp",
    ],
  },
  { id: "integrantes", campos: ["numIntegrantes", "integrantes"] },
  {
    id: "cancion1",
    campos: ["c1Titulo", "c1Autoria", "c1Duracion", "c1Pistas", "c1PistasDetalle"],
  },
  {
    id: "cancion2",
    campos: [
      "c2Tipo",
      "c2Titulo",
      "c2Autoria",
      "c2Duracion",
      "c2Pistas",
      "c2PistasDetalle",
    ],
  },
  { id: "carpeta", campos: ["enlaceCarpeta", "carpetaAbre"] },
  {
    id: "confirmacion",
    campos: ["confVivo", "confIntegrantes", "confContacto", "aceptaPrivacidad"],
  },
] as const;

export type PasoPostulacion = (typeof PASOS_POSTULACION)[number]["id"];

/** Todos los campos que se envían (los opcionales van al final). */
export const CAMPOS_POSTULACION: string[] = [
  ...PASOS_POSTULACION.flatMap((p) => p.campos as readonly string[]),
  "correo",
];

type Datos = Record<string, unknown>;

const vacio = (datos: Datos, campo: string) =>
  datos[campo] === undefined ||
  datos[campo] === null ||
  String(datos[campo]).trim() === "";

/** Un enlace web completo (http/https). */
export function esEnlace(valor: unknown) {
  try {
    const url = new URL(String(valor).trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Devuelve cuáles de `campos` faltan o son inválidos.
 * Reglas condicionales: el compromiso de viaje solo si vienen de otra ciudad;
 * el detalle de pistas solo si usan pistas o secuencias.
 */
export function camposConError(datos: Datos, campos: readonly string[]): string[] {
  return campos.filter((c) => {
    switch (c) {
      case "compromisoViaje":
        return datos.origen === "foranea" && vacio(datos, c);
      case "c1PistasDetalle":
        return datos.c1Pistas === "si" && vacio(datos, c);
      case "c2PistasDetalle":
        return datos.c2Pistas === "si" && vacio(datos, c);
      case "numIntegrantes":
        return vacio(datos, c) || !(Number(datos[c]) >= 1);
      case "enlaceCarpeta":
        return vacio(datos, c) || !esEnlace(datos[c]);
      default:
        return vacio(datos, c);
    }
  });
}

/** Valida el formulario completo. */
export function validarPostulacion(datos: Datos) {
  return camposConError(
    datos,
    PASOS_POSTULACION.flatMap((p) => p.campos as readonly string[])
  );
}
