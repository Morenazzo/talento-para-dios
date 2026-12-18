import type { MetadataRoute } from "next";
import { evento, convocatoria2027 } from "@/config/evento";

const SITIO = evento.sitio;

/** Cada página en sus dos idiomas, declarándose como equivalentes entre sí. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paginas = ["", "/convocatoria", "/aplica", "/privacidad"];
  // El formulario solo se publica a Google cuando la inscripción está abierta.
  if (convocatoria2027.inscripcion.modo === "abierta") {
    paginas.push("/convocatoria/postular");
  }

  return paginas.flatMap((pagina) => {
    const es = `${SITIO}${pagina || "/"}`;
    const en = `${SITIO}/en${pagina}`;
    const alternates = { languages: { es, en } };
    return [
      { url: es, alternates },
      { url: en, alternates },
    ];
  });
}
