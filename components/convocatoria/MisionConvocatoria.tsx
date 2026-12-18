import { getDiccionario, type Locale } from "@/lib/i18n";

/**
 * Misión y propósito del proyecto dentro de la convocatoria, con las mismas
 * palabras que el resto del sitio (`proposito`, versículo de la portada).
 *
 * - Completo: página /convocatoria, justo después de la portada.
 * - Compacto: arriba del formulario, para que quien postula vea para qué.
 */
export function MisionConvocatoria({
  lang,
  compacto = false,
}: {
  lang: Locale;
  compacto?: boolean;
}) {
  const t = getDiccionario(lang);
  const m = t.convocatoria27.mision;

  if (compacto) {
    return (
      <aside
        aria-label={m.kicker}
        className="rounded-2xl border border-dorado/25 bg-noche-medianoche/60 p-6 text-center sm:p-8"
      >
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-dorado">
          {m.kicker}
        </p>
        <p className="mt-4 text-sm text-marfil-suave">{m.compactoIntro}</p>
        <p className="mt-2 font-display text-xl font-bold leading-snug text-marfil sm:text-2xl">
          {t.proposito.inicio}
          <span className="text-dorado-claro">{t.proposito.destacado}</span>
          {t.proposito.final}
        </p>
        <p className="mt-4 text-sm italic text-marfil-suave">
          «{t.hero.titulo}» · {t.hero.referencia}
        </p>
      </aside>
    );
  }

  return (
    <section
      id="mision"
      aria-labelledby="mision-titulo"
      className="relative overflow-hidden bg-noche-carbon py-20 sm:py-28"
    >
      <div aria-hidden className="absolute inset-0 bg-destello-dorado" />
      <div aria-hidden className="textura-destellos absolute inset-0 opacity-70" />
      <div className="container relative z-10 flex max-w-4xl flex-col items-center text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-dorado sm:text-sm">
          {m.kicker}
        </p>
        <h2
          id="mision-titulo"
          className="mt-6 font-display text-3xl font-bold leading-[1.2] text-marfil sm:text-4xl lg:text-5xl"
        >
          {t.proposito.inicio}
          <span className="text-dorado-claro">{t.proposito.destacado}</span>
          {t.proposito.final}
        </h2>
        <div aria-hidden className="linea-dorada mt-8 w-24" />
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-marfil-suave sm:text-lg">
          {t.proposito.apoyo}
        </p>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-marfil sm:text-lg">
          {m.convocatoria}
        </p>
        <blockquote className="mt-8 text-sm italic text-dorado-claro sm:text-base">
          «{t.hero.titulo}» · {t.hero.referencia}
        </blockquote>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.3em] text-dorado sm:text-sm">
          {t.proposito.valores.map((valor, i) => (
            <li key={valor} className="flex items-center gap-6">
              {i > 0 && <span aria-hidden className="h-1 w-1 rounded-full bg-dorado" />}
              {valor}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
