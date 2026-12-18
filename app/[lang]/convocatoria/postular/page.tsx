import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { imagenOg } from "@/lib/imagen-og";
import { SiteNavbar } from "@/components/sections/SiteNavbar";
import { Footer } from "@/components/sections/Footer";
import { Logo } from "@/components/Logo";
import { MisionConvocatoria } from "@/components/convocatoria/MisionConvocatoria";
import { FormularioPostulacion } from "@/components/convocatoria/FormularioPostulacion";
import { getDiccionario, esLocale, ruta } from "@/lib/i18n";
import { evento, convocatoria2027 } from "@/config/evento";

const { modo } = convocatoria2027.inscripcion;

export function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Metadata {
  if (!esLocale(params.lang) || modo === "proximamente") return {};
  const lang = params.lang;
  const m = getDiccionario(lang).convocatoria27.postular.meta;
  const url = ruta(lang, "/convocatoria/postular");

  return {
    title: `${m.titulo} — ${evento.nombre}`,
    description: m.descripcion,
    // En vista previa no debe aparecer en Google.
    robots: modo === "vista-previa" ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: url,
      languages: {
        es: "/convocatoria/postular",
        en: "/en/convocatoria/postular",
        "x-default": "/convocatoria/postular",
      },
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

export default function PostularPage({ params }: { params: { lang: string } }) {
  if (!esLocale(params.lang)) notFound();
  // Mientras la inscripción no abra (ni haya vista previa), la página no existe.
  if (modo === "proximamente") notFound();

  const { lang } = params;
  const p = getDiccionario(lang).convocatoria27.postular;

  return (
    <>
      <SiteNavbar lang={lang} camino="/convocatoria/postular" />
      <main>
        <section
          aria-labelledby="postular-titulo"
          className="relative overflow-hidden bg-noche pb-10 pt-28 sm:pt-36"
        >
          <div aria-hidden className="absolute inset-0 bg-destello-hero" />
          <div className="container relative z-10 flex max-w-3xl flex-col items-center text-center">
            {modo === "vista-previa" && (
              <p
                role="note"
                className="mb-8 flex items-start gap-3 rounded-2xl border border-dorado/40 bg-dorado/10 p-4 text-left text-sm leading-relaxed text-dorado-claro"
              >
                <Eye aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                {p.vistaPrevia}
              </p>
            )}
            <Logo className="h-16 w-16" />
            <p className="mt-6 text-xs font-medium uppercase tracking-[0.3em] text-dorado">
              {p.kicker}
            </p>
            <h1
              id="postular-titulo"
              className="mt-4 font-display text-3xl font-bold leading-tight text-marfil sm:text-5xl"
            >
              {p.titulo}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-marfil-suave sm:text-lg">
              {p.intro}
            </p>
          </div>
        </section>

        <section
          aria-labelledby="antes-titulo"
          className="relative overflow-hidden bg-noche pb-10"
        >
          <div className="container relative z-10 max-w-3xl space-y-6">
            <MisionConvocatoria lang={lang} compacto />
            <div className="rounded-2xl border border-noche-borde bg-noche-panel p-6">
              <h2
                id="antes-titulo"
                className="font-display text-lg font-semibold text-dorado-claro"
              >
                {p.antes.titulo}
              </h2>
              <ol className="mt-4 space-y-3">
                {p.antes.items.map((item, i) => (
                  <li key={item} className="flex gap-4 text-sm leading-relaxed text-marfil-suave">
                    <span
                      aria-hidden
                      className="font-display font-bold italic text-dorado"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section
          aria-label={p.titulo}
          className="relative overflow-hidden bg-noche-medianoche/30 py-12 sm:py-16"
        >
          <div className="container relative z-10 max-w-3xl">
            <FormularioPostulacion lang={lang} vistaPrevia={modo === "vista-previa"} />
            <Link
              href={ruta(lang, "/convocatoria")}
              className="mt-10 inline-flex items-center gap-2 text-sm text-marfil-suave transition-colors hover:text-dorado-claro"
            >
              <ArrowLeft aria-hidden className="h-4 w-4" />
              {p.volver}
            </Link>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </>
  );
}
