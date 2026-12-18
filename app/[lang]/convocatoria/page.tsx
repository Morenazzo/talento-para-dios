import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Clock, Mic2, ArrowRight, ExternalLink, Eye } from "lucide-react";
import { imagenOg } from "@/lib/imagen-og";
import { SiteNavbar } from "@/components/sections/SiteNavbar";
import { Footer } from "@/components/sections/Footer";
import { Logo } from "@/components/Logo";
import { getDiccionario, esLocale, ruta, type Locale } from "@/lib/i18n";
import { evento, convocatoria2027 } from "@/config/evento";

const iconosDatos = [CalendarDays, MapPin, Clock];

const BOTON =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-dorado px-8 py-3 text-center text-base font-semibold text-noche shadow-[0_0_24px_rgba(212,175,55,0.35)] transition-all hover:bg-dorado-claro hover:shadow-[0_0_36px_rgba(245,216,122,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dorado-claro focus-visible:ring-offset-2 focus-visible:ring-offset-noche";

const BOTON_CONTORNO =
  "inline-flex min-h-14 items-center justify-center rounded-full border border-dorado/50 px-8 py-3 text-center text-base font-semibold text-dorado-claro transition-colors hover:border-dorado hover:bg-dorado/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dorado-claro focus-visible:ring-offset-2 focus-visible:ring-offset-noche";

export function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Metadata {
  if (!esLocale(params.lang)) return {};
  const lang = params.lang;
  const m = getDiccionario(lang).convocatoria27.meta;
  const titulo = `${m.titulo} — ${evento.nombre}`;
  const url = ruta(lang, "/convocatoria");

  return {
    title: titulo,
    description: m.descripcion,
    alternates: {
      canonical: url,
      languages: {
        es: "/convocatoria",
        en: "/en/convocatoria",
        "x-default": "/convocatoria",
      },
    },
    openGraph: {
      title: titulo,
      description: m.descripcion,
      url,
      siteName: evento.nombre,
      type: "website",
      locale: lang === "en" ? "en_US" : "es_MX",
      images: [imagenOg],
    },
    twitter: { card: "summary_large_image", images: [imagenOg.url] },
  };
}

/** "2027-02-05" → "5 de febrero de 2027" / "February 5, 2027" (sin saltos por zona horaria). */
function formatoFecha(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export default function ConvocatoriaPage({
  params,
}: {
  params: { lang: string };
}) {
  if (!esLocale(params.lang)) notFound();
  const { lang } = params;
  const c = getDiccionario(lang).convocatoria27;
  const { modo, cierre, resultados } = convocatoria2027.inscripcion;
  const hayFormulario = modo !== "proximamente";

  const avisoHref = `mailto:${evento.contacto.correo}?subject=${encodeURIComponent(
    c.avisoAsunto
  )}&body=${encodeURIComponent(c.avisoCuerpo)}`;

  /** Con formulario (abierto o en vista previa): postular. Sin él: pedir aviso por correo. */
  const cta = hayFormulario ? (
    <Link href={ruta(lang, "/convocatoria/postular")} className={BOTON}>
      {c.ctaAbierta}
      <ArrowRight aria-hidden className="h-5 w-5" />
    </Link>
  ) : (
    <a href={avisoHref} className={BOTON}>
      {c.ctaAvisame}
    </a>
  );

  const filas = [
    {
      etiqueta: c.inscripcion.filas.enlace,
      valor:
        modo === "abierta"
          ? c.inscripcion.abierto
          : modo === "vista-previa"
            ? c.inscripcion.vistaPrevia
            : c.inscripcion.porConfirmar,
      listo: hayFormulario,
    },
    {
      etiqueta: c.inscripcion.filas.cierre,
      valor: cierre ? formatoFecha(cierre, lang) : c.inscripcion.porConfirmar,
      listo: Boolean(cierre),
    },
    {
      etiqueta: c.inscripcion.filas.resultados,
      valor: resultados
        ? formatoFecha(resultados, lang)
        : c.inscripcion.porConfirmar,
      listo: Boolean(resultados),
    },
  ];

  return (
    <>
      <SiteNavbar lang={lang} camino="/convocatoria" />
      <main>
        {/* Portada */}
        <section
          aria-labelledby="conv-titulo"
          className="relative overflow-hidden bg-noche pb-16 pt-32 sm:pb-20 sm:pt-40"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-hero" />
          <div className="container relative z-10 flex max-w-4xl flex-col items-center text-center">
            {modo === "vista-previa" && (
              <p
                role="note"
                className="mb-8 flex items-start gap-3 rounded-2xl border border-dorado/40 bg-dorado/10 p-4 text-left text-sm leading-relaxed text-dorado-claro"
              >
                <Eye aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                {c.postular.vistaPrevia}
              </p>
            )}
            <Logo className="h-20 w-20" />
            <p className="mt-6 text-xs font-medium uppercase tracking-[0.3em] text-dorado">
              {c.kicker}
            </p>
            <h1
              id="conv-titulo"
              className="mt-4 font-display text-4xl font-bold leading-tight text-marfil sm:text-6xl"
            >
              {c.titulo}
            </h1>

            <ul className="mt-12 grid w-full gap-4 text-left sm:grid-cols-3">
              {c.datos.map((d, i) => {
                const Icono = iconosDatos[i % iconosDatos.length];
                return (
                  <li
                    key={d.etiqueta}
                    className="rounded-2xl border border-dorado/25 bg-noche-panel p-5"
                  >
                    <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-dorado">
                      <Icono aria-hidden className="h-4 w-4" />
                      {d.etiqueta}
                    </p>
                    <p className="mt-2 text-lg font-semibold leading-snug text-marfil">
                      {d.valor}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
              {cta}
              <a href="#como-postularse" className={BOTON_CONTORNO}>
                {c.ctaComo}
              </a>
            </div>
          </div>
        </section>

        {/* Siete lugares */}
        <section
          aria-labelledby="lugares-titulo"
          className="relative overflow-hidden bg-noche-medianoche/30 py-20 sm:py-24"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-lateral" />
          <div className="container relative z-10 grid max-w-5xl items-center gap-10 md:grid-cols-[auto_1fr] md:gap-16">
            <div className="flex flex-col items-center text-center md:items-start md:text-left">
              <span
                aria-hidden
                className="font-display text-[8rem] font-bold italic leading-none text-dorado sm:text-[10rem]"
              >
                {c.lugares.numero}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-marfil-suave">
                {c.lugares.numeroEtiqueta}
              </span>
            </div>
            <div>
              <h2
                id="lugares-titulo"
                className="font-display text-3xl font-bold leading-tight text-marfil sm:text-4xl"
              >
                {c.lugares.titulo}
              </h2>
              {c.lugares.parrafos.map((p) => (
                <p
                  key={p}
                  className="mt-5 text-base leading-relaxed text-marfil-suave sm:text-lg"
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Qué escucharemos */}
        <section
          aria-labelledby="audicion-titulo"
          className="relative overflow-hidden bg-noche py-20 sm:py-24"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-dorado" />
          <div className="container relative z-10 max-w-4xl">
            <h2
              id="audicion-titulo"
              className="font-display text-3xl font-bold leading-tight text-marfil sm:text-4xl"
            >
              {c.audicion.titulo}
            </h2>
            <p className="mt-3 text-base font-semibold text-dorado">
              {c.audicion.nota}
            </p>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2">
              {c.audicion.items.map((item, i) => (
                <li
                  key={item.titulo}
                  className="rounded-2xl border border-noche-borde bg-noche-panel p-6"
                >
                  <span
                    aria-hidden
                    className="font-display text-3xl font-bold italic text-dorado"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-semibold text-marfil">
                    {item.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-marfil-suave">
                    {item.texto}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Cómo postularse */}
        <section
          id="como-postularse"
          aria-labelledby="postularse-titulo"
          className="relative scroll-mt-16 overflow-hidden bg-noche-medianoche/30 py-20 sm:py-24"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-lateral-inv" />
          <div className="container relative z-10 max-w-4xl">
            <h2
              id="postularse-titulo"
              className="font-display text-3xl font-bold leading-tight text-marfil sm:text-4xl"
            >
              {c.postularse.titulo}
            </h2>
            <ol className="mt-10 space-y-8">
              {c.postularse.pasos.map((paso, i) => (
                <li key={paso.titulo} className="flex gap-5">
                  <span
                    aria-hidden
                    className="w-12 shrink-0 font-display text-3xl font-bold italic leading-none text-dorado"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-semibold text-marfil sm:text-lg">
                      {paso.titulo}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-marfil-suave sm:text-base">
                      {paso.texto}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-10 rounded-2xl border border-dorado/25 bg-dorado/10 p-6 text-sm leading-relaxed text-marfil sm:text-base">
              {c.postularse.nota}
            </p>
          </div>
        </section>

        {/* Qué ofrece el encuentro */}
        <section
          aria-labelledby="encuentro-titulo"
          className="relative overflow-hidden bg-noche py-20 sm:py-24"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-dorado" />
          <div className="container relative z-10 max-w-4xl">
            <h2
              id="encuentro-titulo"
              className="font-display text-3xl font-bold leading-tight text-marfil sm:text-4xl"
            >
              {c.encuentro.titulo}
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-marfil-suave sm:text-lg">
              {c.encuentro.texto}
            </p>

            <div className="relative mt-10 overflow-hidden rounded-3xl border border-dorado/30 bg-noche-medianoche/60 p-8 sm:p-10">
              <div aria-hidden className="absolute inset-0 bg-destello-dorado" />
              <div className="relative z-10">
                <Mic2 aria-hidden className="h-7 w-7 text-dorado" />
                <h3 className="mt-4 font-display text-2xl font-bold italic text-dorado-claro sm:text-3xl">
                  {c.encuentro.certificada.titulo}
                </h3>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-marfil-suave sm:text-base">
                  {c.encuentro.certificada.texto}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Sede */}
        <section
          id="sede"
          aria-labelledby="sede-titulo"
          className="relative scroll-mt-16 overflow-hidden bg-noche py-20 sm:py-24"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-lateral" />
          <div className="container relative z-10 max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-dorado">
              {c.sede.kicker}
            </p>
            <h2
              id="sede-titulo"
              className="mt-4 font-display text-3xl font-bold leading-tight text-marfil sm:text-4xl"
            >
              {c.sede.titulo}
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-marfil-suave sm:text-lg">
              {c.sede.texto}
            </p>
            <div className="mt-8 flex flex-col gap-6 rounded-2xl border border-dorado/25 bg-noche-panel p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex gap-4">
                <MapPin aria-hidden className="mt-1 h-6 w-6 shrink-0 text-dorado" />
                <address className="not-italic">
                  <p className="font-semibold text-marfil">
                    {convocatoria2027.sede.nombre}
                  </p>
                  <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-dorado">
                    {c.sede.direccionEtiqueta}
                  </p>
                  {convocatoria2027.sede.direccion.map((linea) => (
                    <p key={linea} className="text-sm leading-relaxed text-marfil-suave">
                      {linea}
                    </p>
                  ))}
                </address>
              </div>
              <a
                href={convocatoria2027.sede.mapaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={BOTON_CONTORNO}
              >
                {c.sede.cta}
                <ExternalLink aria-hidden className="ml-2 h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Inscripción y resultados */}
        <section
          id="inscripcion"
          aria-labelledby="inscripcion-titulo"
          className="relative scroll-mt-16 overflow-hidden bg-noche-medianoche/30 py-20 sm:py-24"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-hero opacity-70" />
          <div className="container relative z-10 max-w-3xl">
            <h2
              id="inscripcion-titulo"
              className="font-display text-3xl font-bold leading-tight text-marfil sm:text-4xl"
            >
              {c.inscripcion.titulo}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-marfil-suave">
              {c.inscripcion.intro}
            </p>

            <dl className="mt-8 divide-y divide-noche-borde overflow-hidden rounded-2xl border border-noche-borde bg-noche-panel">
              {filas.map((f) => (
                <div
                  key={f.etiqueta}
                  className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <dt className="text-xs font-medium uppercase tracking-[0.2em] text-dorado">
                    {f.etiqueta}
                  </dt>
                  <dd
                    className={
                      f.listo
                        ? "font-semibold text-marfil"
                        : "text-marfil-suave"
                    }
                  >
                    {f.valor}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-col items-start gap-5">
              {!hayFormulario && (
                <p className="text-sm leading-relaxed text-marfil-suave">
                  {c.inscripcion.avisoTexto}
                </p>
              )}
              {cta}
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </>
  );
}
