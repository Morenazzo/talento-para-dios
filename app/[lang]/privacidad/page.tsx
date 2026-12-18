import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { imagenOg } from "@/lib/imagen-og";
import { SiteNavbar } from "@/components/sections/SiteNavbar";
import { Footer } from "@/components/sections/Footer";
import { getDiccionario, esLocale, ruta, type Locale } from "@/lib/i18n";
import { evento, privacidad } from "@/config/evento";

export function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Metadata {
  if (!esLocale(params.lang)) return {};
  const lang = params.lang;
  const m = getDiccionario(lang).privacidad.meta;
  const url = ruta(lang, "/privacidad");
  return {
    title: `${m.titulo} — ${evento.nombre}`,
    description: m.descripcion,
    alternates: {
      canonical: url,
      languages: { es: "/privacidad", en: "/en/privacidad", "x-default": "/privacidad" },
    },
    openGraph: {
      title: m.titulo,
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

function fecha(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export default function PrivacidadPage({ params }: { params: { lang: string } }) {
  if (!esLocale(params.lang)) notFound();
  const { lang } = params;
  const p = getDiccionario(lang).privacidad;

  return (
    <>
      <SiteNavbar lang={lang} camino="/privacidad" />
      <main>
        <article className="bg-noche pb-20 pt-32 sm:pt-40">
          <div className="container max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-dorado">
              {p.kicker}
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-marfil sm:text-5xl">
              {p.titulo}
            </h1>
            <p className="mt-3 text-sm text-marfil-suave">
              {p.actualizado} {fecha(privacidad.actualizado, lang)}
            </p>

            <section aria-labelledby="resp-titulo" className="mt-10">
              <h2 id="resp-titulo" className="font-display text-xl font-semibold text-dorado-claro">
                {p.responsableTitulo}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-marfil-suave">
                <strong className="font-semibold text-marfil">{privacidad.responsable}</strong>{" "}
                {p.responsableTexto}
              </p>
              {privacidad.domicilio && (
                <p className="mt-2 text-base text-marfil-suave">
                  {p.domicilio} {privacidad.domicilio}
                </p>
              )}
              <p className="mt-2 text-base text-marfil-suave">
                {p.contacto}{" "}
                <a
                  href={`mailto:${evento.contacto.correo}`}
                  className="font-medium text-dorado-claro underline underline-offset-4 hover:text-dorado"
                >
                  {evento.contacto.correo}
                </a>
              </p>
            </section>

            {p.secciones.map((s, i) => (
              <section key={s.titulo} aria-labelledby={`priv-${i}`} className="mt-10">
                <h2 id={`priv-${i}`} className="font-display text-xl font-semibold text-dorado-claro">
                  {s.titulo}
                </h2>
                {s.parrafos?.map((t) => (
                  <p key={t} className="mt-3 text-base leading-relaxed text-marfil-suave">
                    {t}
                  </p>
                ))}
                {s.lista && (
                  <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-relaxed text-marfil-suave marker:text-dorado">
                    {s.lista.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
                {s.cierre && (
                  <p className="mt-3 text-base leading-relaxed text-marfil-suave">{s.cierre}</p>
                )}
              </section>
            ))}

            <Link
              href={ruta(lang, "/convocatoria")}
              className="mt-12 inline-flex items-center gap-2 text-sm text-marfil-suave transition-colors hover:text-dorado-claro"
            >
              <ArrowLeft aria-hidden className="h-4 w-4" />
              {p.volver}
            </Link>
          </div>
        </article>
      </main>
      <Footer lang={lang} />
    </>
  );
}
