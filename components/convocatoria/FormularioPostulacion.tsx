"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDiccionario, ruta, type Locale } from "@/lib/i18n";
import {
  PASOS_POSTULACION,
  camposConError,
  esEnlace,
  validarPostulacion,
} from "@/lib/postulacion";
import { cn } from "@/lib/utils";

type Textos = ReturnType<typeof getDiccionario>["convocatoria27"]["postular"];

const TOTAL = PASOS_POSTULACION.length;

const inputCls =
  "w-full rounded-xl border border-noche-borde bg-noche px-4 py-3 text-sm text-marfil placeholder:text-marfil-suave/50 focus:border-dorado/60 focus:outline-none focus:ring-1 focus:ring-dorado/40 aria-[invalid=true]:border-red-400/70";

function Campo({
  id,
  label,
  requerido = true,
  ayuda,
  error,
  children,
}: {
  id: string;
  label: string;
  requerido?: boolean;
  ayuda?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-marfil">
        {label}
        {requerido && (
          <span aria-hidden className="text-dorado">
            {" "}
            *
          </span>
        )}
      </label>
      {ayuda && (
        <p id={`${id}-ayuda`} className="mt-1 text-xs leading-relaxed text-marfil-suave">
          {ayuda}
        </p>
      )}
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

/** Opciones tipo tarjeta (radio) con título y ayuda. */
function Opciones({
  name,
  legend,
  valor,
  onCambio,
  opciones,
  error,
}: {
  name: string;
  legend: string;
  valor: string;
  onCambio: (v: string) => void;
  opciones: { valor: string; titulo: string; ayuda?: string }[];
  error?: string;
}) {
  return (
    <fieldset aria-invalid={!!error}>
      <legend className="text-sm font-medium text-marfil">
        {legend}
        <span aria-hidden className="text-dorado"> *</span>
      </legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {opciones.map((op) => (
          <label
            key={op.valor}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
              valor === op.valor
                ? "border-dorado/60 bg-dorado/5"
                : "border-noche-borde bg-noche hover:border-dorado/30"
            )}
          >
            <input
              type="radio"
              name={name}
              value={op.valor}
              checked={valor === op.valor}
              onChange={() => onCambio(op.valor)}
              className="mt-1 h-4 w-4 accent-[#D4AF37]"
            />
            <span>
              <span className="block text-sm font-semibold text-marfil">{op.titulo}</span>
              {op.ayuda && (
                <span className="mt-1 block text-xs leading-relaxed text-marfil-suave">
                  {op.ayuda}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function SiNo({
  name,
  legend,
  valor,
  onCambio,
  si,
  no,
  error,
}: {
  name: string;
  legend: string;
  valor: string;
  onCambio: (v: string) => void;
  si: string;
  no: string;
  error?: string;
}) {
  return (
    <fieldset aria-invalid={!!error}>
      <legend className="text-sm font-medium text-marfil">
        {legend}
        <span aria-hidden className="text-dorado"> *</span>
      </legend>
      <div className="mt-2 flex gap-6">
        {[
          { v: "si", e: si },
          { v: "no", e: no },
        ].map((op) => (
          <label
            key={op.v}
            className="flex cursor-pointer items-center gap-2 text-sm text-marfil-suave"
          >
            <input
              type="radio"
              name={name}
              value={op.v}
              checked={valor === op.v}
              onChange={() => onCambio(op.v)}
              className="h-4 w-4 accent-[#D4AF37]"
            />
            {op.e}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Casilla({
  name,
  label,
  error,
}: {
  name: string;
  label: ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-marfil">
        <input
          type="checkbox"
          name={name}
          value="si"
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#D4AF37]"
          aria-invalid={!!error}
        />
        <span>
          {label}
          <span aria-hidden className="text-dorado"> *</span>
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-1.5 pl-7 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

function TituloSeccion({ children }: { children: ReactNode }) {
  return (
    <h3 className="border-b border-noche-borde pb-3 font-display text-lg font-semibold text-dorado-claro">
      {children}
    </h3>
  );
}

/** Los tres datos de una canción: título, autoría y duración. */
function DatosCancion({
  p,
  prefijo,
  errores,
}: {
  p: Textos;
  prefijo: "c1" | "c2";
  errores: Record<string, string>;
}) {
  const f = p.campos;
  const k = (s: string) => `${prefijo}${s}`;
  return (
    <>
      <Campo id={k("Titulo")} label={f.titulo} error={errores[k("Titulo")]}>
        <input id={k("Titulo")} name={k("Titulo")} type="text" className={inputCls} aria-invalid={!!errores[k("Titulo")]} />
      </Campo>
      <div className="grid gap-6 sm:grid-cols-[1fr_10rem]">
        <Campo id={k("Autoria")} label={f.autoria} ayuda={f.autoriaAyuda} error={errores[k("Autoria")]}>
          <input id={k("Autoria")} name={k("Autoria")} type="text" className={inputCls} aria-invalid={!!errores[k("Autoria")]} aria-describedby={`${k("Autoria")}-ayuda`} />
        </Campo>
        <Campo id={k("Duracion")} label={f.duracion} error={errores[k("Duracion")]}>
          <input id={k("Duracion")} name={k("Duracion")} type="text" inputMode="numeric" placeholder={f.duracionEjemplo} className={inputCls} aria-invalid={!!errores[k("Duracion")]} />
        </Campo>
      </div>
    </>
  );
}

export function FormularioPostulacion({
  lang,
  vistaPrevia,
}: {
  lang: Locale;
  /** En vista previa no se envía nada: se simula la confirmación. */
  vistaPrevia: boolean;
}) {
  const p = getDiccionario(lang).convocatoria27.postular;
  const f = p.campos;
  const formRef = useRef<HTMLFormElement>(null);
  const [paso, setPaso] = useState(0);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [estado, setEstado] = useState<"idle" | "enviando" | "exito" | "error" | "cerrada">("idle");
  // Opciones que cambian lo que se muestra o se exige.
  const [origen, setOrigen] = useState("");
  const [c1Pistas, setC1Pistas] = useState("");
  const [c2Tipo, setC2Tipo] = useState("");
  const [c2Pistas, setC2Pistas] = useState("");

  const esUltimo = paso === TOTAL - 1;
  const titulosPaso = [
    p.pasos.banda,
    p.pasos.integrantes,
    p.pasos.cancion1,
    p.pasos.cancion2,
    p.pasos.carpeta,
    p.pasos.confirmacion,
  ];

  const leer = () =>
    formRef.current
      ? (Object.fromEntries(new FormData(formRef.current).entries()) as Record<string, string>)
      : {};

  function mensajeDe(campo: string, datos: Record<string, string>) {
    if (campo === "enlaceCarpeta" && datos.enlaceCarpeta?.trim() && !esEnlace(datos.enlaceCarpeta))
      return p.errorEnlace;
    if (campo === "numIntegrantes" && datos.numIntegrantes?.trim()) return p.errorNumero;
    return p.errorCampo;
  }

  function validar(campos: readonly string[]) {
    const datos = leer();
    const nuevos: Record<string, string> = {};
    for (const c of camposConError(datos, campos)) nuevos[c] = mensajeDe(c, datos);
    return nuevos;
  }

  function irA(n: number) {
    setPaso(n);
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" })
    );
  }

  function alSiguiente() {
    const campos = PASOS_POSTULACION[paso].campos as readonly string[];
    const nuevos = validar(campos);
    setErrores((prev) => {
      const limpio = { ...prev };
      campos.forEach((c) => delete limpio[c]);
      return { ...limpio, ...nuevos };
    });
    if (Object.keys(nuevos).length) {
      setEstado("error");
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.scrollIntoView({ block: "center", behavior: "smooth" })
      );
      return;
    }
    setEstado("idle");
    irA(Math.min(paso + 1, TOTAL - 1));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = leer();
    const fallos = validarPostulacion(datos);
    const nuevos: Record<string, string> = {};
    fallos.forEach((c) => (nuevos[c] = mensajeDe(c, datos)));
    setErrores(nuevos);
    if (fallos.length) {
      const primero = PASOS_POSTULACION.findIndex((s) =>
        (s.campos as readonly string[]).some((c) => nuevos[c])
      );
      setEstado("error");
      if (primero !== -1 && primero !== paso) irA(primero);
      return;
    }

    setEstado("enviando");
    try {
      const res = await fetch("/api/postulaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      if (res.status === 410) {
        setEstado("cerrada");
        return;
      }
      if (!res.ok) throw new Error();
      setEstado("exito");
    } catch {
      setEstado("error");
    }
  }

  function reiniciar() {
    formRef.current?.reset();
    setOrigen("");
    setC1Pistas("");
    setC2Tipo("");
    setC2Pistas("");
    setErrores({});
    setPaso(0);
    setEstado("idle");
  }

  if (estado === "exito") {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 rounded-2xl border border-dorado/30 bg-noche-panel p-10 text-center"
      >
        <CheckCircle2 aria-hidden className="h-12 w-12 text-dorado" />
        <h3 className="font-display text-2xl font-bold text-marfil">{p.exito.titulo}</h3>
        <p className="max-w-md text-marfil-suave">
          {vistaPrevia ? p.exito.textoVistaPrevia : p.exito.texto}
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Link
            href={ruta(lang, "/convocatoria")}
            className="inline-flex h-11 items-center justify-center rounded-full bg-dorado px-6 text-sm font-semibold text-noche transition-all hover:bg-dorado-claro"
          >
            {p.exito.volver}
          </Link>
          <Button variant="contorno" type="button" onClick={reiniciar}>
            {p.exito.otra}
          </Button>
        </div>
      </div>
    );
  }

  const oculto = (n: number) => cn("space-y-6", paso !== n && "hidden");

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      onKeyDown={(e) => {
        const t = e.target as HTMLElement;
        if (e.key === "Enter" && t.tagName !== "TEXTAREA" && !esUltimo) {
          e.preventDefault();
          alSiguiente();
        }
      }}
      className="space-y-8"
    >
      {/* Progreso */}
      <div>
        <div className="flex items-center justify-between text-xs text-marfil-suave">
          <span>
            {p.paso} {paso + 1} {p.de} {TOTAL}
          </span>
          <span className="text-dorado-claro">{titulosPaso[paso]}</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-noche-borde">
          <div
            className="h-full rounded-full bg-dorado transition-all duration-300"
            style={{ width: `${((paso + 1) / TOTAL) * 100}%` }}
          />
        </div>
      </div>
      <p className="text-sm text-marfil-suave">{p.obligatorio}</p>

      {/* Trampa para bots: las personas no lo ven ni lo llenan. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Sitio web
          <input type="text" name="sitioWeb" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* 1 — Tu banda */}
      <section aria-label={p.pasos.banda} className={oculto(0)}>
        <TituloSeccion>{p.pasos.banda}</TituloSeccion>
        <Campo id="nombreBanda" label={f.nombreBanda} error={errores.nombreBanda}>
          <input id="nombreBanda" name="nombreBanda" type="text" className={inputCls} aria-invalid={!!errores.nombreBanda} />
        </Campo>
        <Campo id="ciudad" label={f.ciudad} error={errores.ciudad}>
          <input id="ciudad" name="ciudad" type="text" placeholder="Toluca, Estado de México" className={inputCls} aria-invalid={!!errores.ciudad} />
        </Campo>
        <Opciones
          name="origen"
          legend={f.origen}
          valor={origen}
          onCambio={setOrigen}
          error={errores.origen}
          opciones={[
            { valor: "local", titulo: f.local, ayuda: f.localAyuda },
            { valor: "foranea", titulo: f.foranea, ayuda: f.foraneaAyuda },
          ]}
        />
        {origen === "foranea" && (
          <Casilla name="compromisoViaje" label={f.compromisoViaje} error={errores.compromisoViaje} />
        )}
        <Campo id="presentacion" label={f.presentacion} ayuda={f.presentacionAyuda} error={errores.presentacion}>
          <textarea id="presentacion" name="presentacion" rows={4} className={inputCls} aria-invalid={!!errores.presentacion} aria-describedby="presentacion-ayuda" />
        </Campo>
        <Campo id="redes" label={f.redes} ayuda={f.redesAyuda} error={errores.redes}>
          <input id="redes" name="redes" type="text" placeholder="@mibanda · youtube.com/…" className={inputCls} aria-invalid={!!errores.redes} aria-describedby="redes-ayuda" />
        </Campo>
        <div className="grid gap-6 sm:grid-cols-2">
          <Campo id="contactoNombre" label={f.contactoNombre} error={errores.contactoNombre}>
            <input id="contactoNombre" name="contactoNombre" type="text" autoComplete="name" className={inputCls} aria-invalid={!!errores.contactoNombre} />
          </Campo>
          <Campo id="whatsapp" label={f.whatsapp} error={errores.whatsapp}>
            <input id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" className={inputCls} aria-invalid={!!errores.whatsapp} />
          </Campo>
        </div>
        <Campo id="correo" label={f.correo} requerido={false}>
          <input id="correo" name="correo" type="email" autoComplete="email" className={inputCls} />
        </Campo>
      </section>

      {/* 2 — Integrantes */}
      <section aria-label={p.pasos.integrantes} className={oculto(1)}>
        <TituloSeccion>{p.pasos.integrantes}</TituloSeccion>
        <div className="grid gap-6 sm:grid-cols-[10rem_1fr]">
          <Campo id="numIntegrantes" label={f.numIntegrantes} error={errores.numIntegrantes}>
            <input id="numIntegrantes" name="numIntegrantes" type="number" min={1} className={inputCls} aria-invalid={!!errores.numIntegrantes} />
          </Campo>
          <Campo id="integrantes" label={f.integrantes} ayuda={f.integrantesAyuda} error={errores.integrantes}>
            <textarea id="integrantes" name="integrantes" rows={5} placeholder={f.integrantesEjemplo} className={inputCls} aria-invalid={!!errores.integrantes} aria-describedby="integrantes-ayuda" />
          </Campo>
        </div>
      </section>

      {/* 3 — Canción 1 (original) */}
      <section aria-label={p.pasos.cancion1} className={oculto(2)}>
        <TituloSeccion>{p.pasos.cancion1}</TituloSeccion>
        <DatosCancion p={p} prefijo="c1" errores={errores} />
        <SiNo name="c1Pistas" legend={f.pistas} valor={c1Pistas} onCambio={setC1Pistas} si={f.si} no={f.no} error={errores.c1Pistas} />
        {c1Pistas === "si" && (
          <Campo id="c1PistasDetalle" label={f.pistasDetalle} error={errores.c1PistasDetalle}>
            <textarea id="c1PistasDetalle" name="c1PistasDetalle" rows={3} className={inputCls} aria-invalid={!!errores.c1PistasDetalle} />
          </Campo>
        )}
      </section>

      {/* 4 — Canción 2 */}
      <section aria-label={p.pasos.cancion2} className={oculto(3)}>
        <TituloSeccion>{p.pasos.cancion2}</TituloSeccion>
        <Opciones
          name="c2Tipo"
          legend={f.tipo}
          valor={c2Tipo}
          onCambio={setC2Tipo}
          error={errores.c2Tipo}
          opciones={[
            { valor: "propia", titulo: f.propia },
            { valor: "otro", titulo: f.otroAutor, ayuda: f.otroAutorAyuda },
          ]}
        />
        <DatosCancion p={p} prefijo="c2" errores={errores} />
        <SiNo name="c2Pistas" legend={f.pistas} valor={c2Pistas} onCambio={setC2Pistas} si={f.si} no={f.no} error={errores.c2Pistas} />
        {c2Pistas === "si" && (
          <Campo id="c2PistasDetalle" label={f.pistasDetalle} error={errores.c2PistasDetalle}>
            <textarea id="c2PistasDetalle" name="c2PistasDetalle" rows={3} className={inputCls} aria-invalid={!!errores.c2PistasDetalle} />
          </Campo>
        )}
      </section>

      {/* 5 — Carpeta */}
      <section aria-label={p.pasos.carpeta} className={oculto(4)}>
        <TituloSeccion>{p.pasos.carpeta}</TituloSeccion>
        <Campo id="enlaceCarpeta" label={f.enlaceCarpeta} ayuda={f.enlaceCarpetaAyuda} error={errores.enlaceCarpeta}>
          <input id="enlaceCarpeta" name="enlaceCarpeta" type="url" placeholder="https://drive.google.com/…" className={inputCls} aria-invalid={!!errores.enlaceCarpeta} aria-describedby="enlaceCarpeta-ayuda" />
        </Campo>
        <Casilla name="carpetaAbre" label={f.carpetaAbre} error={errores.carpetaAbre} />
        <p className="flex gap-3 rounded-2xl border border-dorado/25 bg-dorado/10 p-5 text-sm leading-relaxed text-marfil">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-dorado" />
          {p.carpetaNota}
        </p>
      </section>

      {/* 6 — Confirmación */}
      <section aria-label={p.pasos.confirmacion} className={oculto(5)}>
        <TituloSeccion>{p.pasos.confirmacion}</TituloSeccion>
        <Casilla name="confVivo" label={f.confVivo} error={errores.confVivo} />
        <Casilla name="confIntegrantes" label={f.confIntegrantes} error={errores.confIntegrantes} />
        <Casilla name="confContacto" label={f.confContacto} error={errores.confContacto} />
        <Casilla
          name="aceptaPrivacidad"
          error={errores.aceptaPrivacidad}
          label={
            <>
              {f.confPrivacidadAntes}
              <Link
                href={ruta(lang, "/privacidad")}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-dorado-claro underline underline-offset-4 hover:text-dorado"
              >
                {f.confPrivacidadEnlace}
              </Link>
              {f.confPrivacidadDespues}
            </>
          }
        />
      </section>

      {estado === "cerrada" && (
        <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-950/30 p-4 text-sm text-red-200">
          <AlertCircle aria-hidden className="h-4 w-4 shrink-0" />
          {p.errorCerrada}
        </p>
      )}

      {estado === "error" && (
        <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-950/30 p-4 text-sm text-red-200">
          <AlertCircle aria-hidden className="h-4 w-4 shrink-0" />
          {Object.keys(errores).length > 0 ? p.errorPaso : p.errorEnvio}
        </p>
      )}

      <div className="flex items-center justify-between gap-4 border-t border-noche-borde pt-6">
        {paso > 0 ? (
          <Button type="button" variant="contorno" onClick={() => irA(paso - 1)}>
            <ChevronLeft aria-hidden className="h-4 w-4" />
            {p.atras}
          </Button>
        ) : (
          <span />
        )}
        {esUltimo ? (
          <Button type="submit" disabled={estado === "enviando"}>
            {estado === "enviando" ? p.enviando : p.enviar}
          </Button>
        ) : (
          <Button type="button" onClick={alSiguiente}>
            {p.siguiente}
            <ChevronRight aria-hidden className="h-4 w-4" />
          </Button>
        )}
      </div>
    </form>
  );
}
