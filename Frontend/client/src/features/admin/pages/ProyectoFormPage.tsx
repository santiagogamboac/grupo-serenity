import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { mensajeDeError } from "@/lib/api";
import {
  useActualizarProyecto,
  useAgregarImagenProyecto,
  useAlojamientos,
  useAltImagenProyecto,
  useCrearProyecto,
  useEliminarImagenProyecto,
  useProyecto,
  useProyectos,
  useReordenarImagenesProyecto,
} from "../api";
import { TarjetaEscena } from "@/features/public/sections/TarjetaEscena";
import { BotonEliminar, Campo, EncabezadoPagina, moverId, Ordenar, SelectorImagen } from "../componentes";
import type { ProyectoAdmin, ProyectoImagenAdmin } from "../tipos";
import { AlojamientosProyecto } from "./AlojamientosProyecto";
import { AnunciosProyecto } from "./AnunciosProyecto";

const enlaceSeguro = (v: string | null | undefined) => {
  if (!v) return true;
  return /^(#|\/(?!\/)|https?:\/\/|mailto:|tel:)/i.test(v.trim());
};

const esquema = z.object({
  nombre: z.string().trim().min(1, "Requerido.").max(120),
  etiqueta: z.string().trim().min(1, "Requerido.").max(40),
  icono: z.string().min(1, "Elige un icono."),
  ubicacionEtiqueta: z.string().trim().min(1, "Requerido.").max(120),
  titulo: z.string().trim().min(1, "Requerido.").max(120),
  descripcion: z.string().trim().min(1, "Requerido.").max(800),
  metaLugar: z.string().trim().max(120),
  metaEstancia: z.string().trim().max(120),
  urlReserva: z.string().trim().max(500).refine(enlaceSeguro, "Debe empezar por https://, http://, # o /."),
  ctaTexto: z.string().trim().min(1, "Requerido.").max(60),
  publicado: z.boolean(),
});
type Valores = z.infer<typeof esquema>;

const VACIO: Valores = {
  nombre: "", etiqueta: "", icono: "sun", ubicacionEtiqueta: "", titulo: "", descripcion: "",
  metaLugar: "", metaEstancia: "", urlReserva: "", ctaTexto: "Ver alojamientos", publicado: true,
};

export function ProyectoFormPage({ id }: { id: number | null }) {
  const [, navegar] = useLocation();
  const { data: proyecto, isPending, isError } = useProyecto(id);
  const { data: todos } = useProyectos();
  // Tipos ya usados por otros escenarios: se sugieren para que los filtros del sitio no se dupliquen ("Playa" vs "playa").
  const tipos = Array.from(new Set((todos ?? []).map(p => p.etiqueta.trim()).filter(Boolean)));
  const crear = useCrearProyecto();
  const actualizar = useActualizarProyecto();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Valores>({ resolver: zodResolver(esquema), defaultValues: VACIO });

  // Carga los datos del proyecto en el formulario al llegar (o al cambiar de proyecto).
  useEffect(() => {
    if (proyecto) reset({ ...proyecto, urlReserva: proyecto.urlReserva ?? "" });
  }, [proyecto, reset]);

  const guardar = handleSubmit(async v => {
    const datos = { ...v, urlReserva: v.urlReserva || null };
    try {
      if (id === null) {
        const creado = await crear.mutateAsync(datos);
        toast.success("Escenario creado. Ahora agrégale imágenes.");
        navegar(`/admin/proyectos/${creado.id}`);
      } else {
        const actualizado = await actualizar.mutateAsync({ id, datos });
        toast.success("Escenario guardado: ya se ve en el sitio");
        reset({ ...actualizado, urlReserva: actualizado.urlReserva ?? "" });
      }
    } catch (e) {
      // useMutacion ya muestra el toast de error.
      void e;
    }
  });

  if (id !== null && isPending) return <Skeleton className="h-96" />;
  if (id !== null && (isError || !proyecto)) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">No encontramos ese escenario.</p>
        <Button asChild variant="outline">
          <Link href="/admin/proyectos">Volver a escenarios</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <EncabezadoPagina
        titulo={id === null ? "Nuevo escenario" : proyecto!.nombre}
        descripcion={id === null ? "Completa los datos; las imágenes se agregan justo después de crearlo." : `Dirección pública: ${proyecto!.slug}`}
        acciones={
          <Button asChild variant="outline">
            <Link href="/admin/proyectos">
              <ArrowLeft /> Escenarios
            </Link>
          </Button>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <form onSubmit={guardar} noValidate className="space-y-5 rounded-lg border bg-card p-5" aria-label="Datos del escenario">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre del destino" htmlFor="nombre" error={errors.nombre?.message} ayuda="Título de la tarjeta. También se usa en el formulario de reservas.">
              <Input id="nombre" {...register("nombre")} />
            </Campo>
            <Campo
              etiqueta="Tipo de escenario"
              htmlFor="etiqueta"
              error={errors.etiqueta?.message}
              ayuda="Sale sobre la foto y crea el filtro del sitio (Todos / Playa / Montaña…). Escríbelo igual en los destinos que comparten filtro."
            >
              <Input id="etiqueta" list="tipos-escenario" {...register("etiqueta")} />
              <datalist id="tipos-escenario">
                {tipos.map(t => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </Campo>
          </div>
          <Campo etiqueta="Región" htmlFor="ubicacionEtiqueta" error={errors.ubicacionEtiqueta?.message} ayuda="En versalitas sobre el nombre. Ej.: Santa Marta · Magdalena">
            <Input id="ubicacionEtiqueta" {...register("ubicacionEtiqueta")} />
          </Campo>
          <Campo etiqueta="Lema" htmlFor="titulo" error={errors.titulo?.message} ayuda="Frase corta en cursiva bajo el nombre. Ej.: El mar cerca.">
            <Input id="titulo" {...register("titulo")} />
          </Campo>
          <Campo etiqueta="Descripción" htmlFor="descripcion" error={errors.descripcion?.message}>
            <Textarea id="descripcion" rows={3} {...register("descripcion")} />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Dato 1 (opcional)" htmlFor="metaLugar" error={errors.metaLugar?.message} ayuda="Línea inferior de la tarjeta. Ej.: Reserva del Mar">
              <Input id="metaLugar" {...register("metaLugar")} />
            </Campo>
            <Campo etiqueta="Dato 2 (opcional)" htmlFor="metaEstancia" error={errors.metaEstancia?.message} ayuda="Se une al dato 1 con «·». Ej.: Escapadas desde 2 noches">
              <Input id="metaEstancia" {...register("metaEstancia")} />
            </Campo>
            <Campo
              etiqueta="Enlace del botón"
              htmlFor="urlReserva"
              error={errors.urlReserva?.message}
              ayuda="Si el destino tiene alojamientos con reserva en línea, el botón lleva a la reserva y este enlace no se usa. Vacío y sin alojamientos = sin botón."
            >
              <Input id="urlReserva" placeholder="https://…" {...register("urlReserva")} />
            </Campo>
            <Campo etiqueta="Texto del botón" htmlFor="ctaTexto" error={errors.ctaTexto?.message}>
              <Input id="ctaTexto" {...register("ctaTexto")} />
            </Campo>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={watch("publicado")} onCheckedChange={v => setValue("publicado", v, { shouldDirty: true })} aria-label="Publicado" />
            Publicado (visible en el sitio)
          </label>

          <div className="flex items-center gap-3 border-t pt-4">
            <Button type="submit" disabled={isSubmitting || (id !== null && !isDirty)}>
              {isSubmitting ? "Guardando…" : id === null ? "Crear escenario" : "Guardar cambios"}
            </Button>
            {id !== null && !isDirty && <span className="text-xs text-muted-foreground">Sin cambios por guardar.</span>}
          </div>
        </form>

        {proyecto ? (
          <VistaPreviaGuardado valores={watch()} proyecto={proyecto} indice={Math.max(0, todos?.findIndex(p => p.id === proyecto.id) ?? 0)} />
        ) : (
          <VistaPrevia valores={watch()} indice={todos?.length ?? 0} reservable={false} />
        )}
      </div>

      {proyecto && <Galeria proyecto={proyecto} />}
      {proyecto && <AlojamientosProyecto proyectoId={proyecto.id} />}
      {proyecto && <AnunciosProyecto proyectoId={proyecto.id} />}
    </>
  );
}

// ─── Vista previa ─────────────────────────────────────────────────────────────

/** Escenario ya creado: es reservable en línea si tiene algún alojamiento publicado (igual que en el sitio). */
function VistaPreviaGuardado({ valores, proyecto, indice }: { valores: Valores; proyecto: ProyectoAdmin; indice: number }) {
  const { data: alojamientos } = useAlojamientos(proyecto.id);
  const reservable = (alojamientos ?? []).some(a => a.publicado);
  return <VistaPrevia valores={valores} proyecto={proyecto} indice={indice} reservable={reservable} />;
}

/** La tarjeta tal como sale en "Elige tu escenario", con los valores del formulario aún sin guardar. */
function VistaPrevia({
  valores,
  proyecto,
  indice,
  reservable,
}: {
  valores: Valores;
  proyecto?: ProyectoAdmin;
  indice: number;
  reservable: boolean;
}) {
  const foto = proyecto?.imagenes[0];
  return (
    <aside className="space-y-2 lg:sticky lg:top-4" aria-label="Vista previa de la tarjeta">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Vista previa en el sitio</p>
      <div className="site-shell escena-preview rounded-lg border p-4">
        <article className="escena pointer-events-none">
          <TarjetaEscena
            datos={{ ...valores, foto: foto ? { url: foto.url, textoAlt: foto.textoAlt } : undefined }}
            indice={indice}
            // Mismo criterio que la landing: con reserva en línea el botón va a #reservas; si no, al enlace (o no hay botón).
            enlace={reservable ? "#reservas" : valores.urlReserva || null}
            onElegir={undefined}
          />
        </article>
      </div>
      {!reservable && !valores.urlReserva && (
        <p className="text-xs text-muted-foreground">Sin botón: no tiene alojamientos publicados ni enlace.</p>
      )}
      {!foto && <p className="text-xs text-muted-foreground">La foto de la tarjeta es la primera de la galería.</p>}
      {!valores.publicado && <p className="text-xs text-muted-foreground">Borrador: no se muestra en el sitio hasta publicarlo.</p>}
    </aside>
  );
}

// ─── Galería ──────────────────────────────────────────────────────────────────

function Galeria({ proyecto }: { proyecto: ProyectoAdmin }) {
  const [selector, setSelector] = useState(false);
  const agregar = useAgregarImagenProyecto();
  const quitar = useEliminarImagenProyecto();
  const reordenar = useReordenarImagenesProyecto();
  const imagenes = proyecto.imagenes;

  return (
    <section className="mt-8" aria-label="Galería del proyecto">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Imágenes</h2>
          <p className="text-sm text-muted-foreground">
            La <strong>primera</strong> es la foto grande del destino y la <strong>segunda</strong> la de la franja inferior.
          </p>
        </div>
        <Button variant="outline" onClick={() => setSelector(true)}>
          <Plus /> Agregar imagen
        </Button>
      </div>

      {imagenes.length === 0 && (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          Este proyecto aún no tiene imágenes.
        </p>
      )}

      <ul className="space-y-3">
        {imagenes.map((img, i) => (
          <FilaImagen
            key={img.id}
            proyectoId={proyecto.id}
            img={img}
            indice={i}
            total={imagenes.length}
            ocupado={reordenar.isPending}
            onMover={d => reordenar.mutate({ id: proyecto.id, ids: moverId(imagenes, i, d) })}
            onQuitar={() => quitar.mutate({ id: proyecto.id, imagenId: img.id })}
          />
        ))}
      </ul>

      <SelectorImagen
        abierto={selector}
        onCerrar={() => setSelector(false)}
        onElegir={m =>
          agregar.mutate(
            { id: proyecto.id, mediaId: m.id, textoAlt: "" },
            { onError: e => toast.error(mensajeDeError(e)) }
          )
        }
      />
    </section>
  );
}

function FilaImagen({
  proyectoId,
  img,
  indice,
  total,
  ocupado,
  onMover,
  onQuitar,
}: {
  proyectoId: number;
  img: ProyectoImagenAdmin;
  indice: number;
  total: number;
  ocupado: boolean;
  onMover: (d: -1 | 1) => void;
  onQuitar: () => void;
}) {
  const [alt, setAlt] = useState(img.textoAlt);
  const guardarAlt = useAltImagenProyecto();
  useEffect(() => setAlt(img.textoAlt), [img.textoAlt]);

  return (
    <li className="flex items-center gap-3 rounded-lg border bg-card p-3">
      <Ordenar indice={indice} total={total} deshabilitado={ocupado} onMover={onMover} />
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
        {img.url ? <img src={img.url} alt={img.textoAlt} className="size-full object-cover" /> : <ImageIcon />}
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {indice === 0 ? "Foto principal" : indice === 1 ? "Franja inferior" : `Imagen ${indice + 1}`}
        </span>
        <Input
          value={alt}
          maxLength={200}
          placeholder="Texto alternativo (describe la imagen)"
          aria-label="Texto alternativo"
          onChange={e => setAlt(e.target.value)}
          onBlur={() => alt !== img.textoAlt && guardarAlt.mutate({ id: proyectoId, imagenId: img.id, textoAlt: alt })}
        />
      </div>
      <BotonEliminar onClick={onQuitar} etiqueta="Quitar del proyecto" />
    </li>
  );
}
