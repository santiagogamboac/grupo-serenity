import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { RichTitle } from "@/components/RichTitle";
import type { AlojamientoPublico, DestinosContenido, ProyectoPublico } from "@/lib/types";
import { TarjetasAlojamientos } from "../alojamiento/TarjetasAlojamientos";
import { EASE, Revelar } from "../motion";
import { TEXTOS } from "../textos";
import { TarjetaEscena } from "./TarjetaEscena";

interface Props {
  seccion: DestinosContenido;
  proyectos: ProyectoPublico[];
  /** Proyectos con alojamientos que se reservan en el sitio: su botón lleva a #reservas con el destino elegido. */
  reservables: Set<number>;
  onReservar: (proyectoId: number) => void;
  /** Alojamientos reservables: los de cada destino visible se listan con enlace a su detalle. */
  alojamientos?: AlojamientoPublico[];
}

const TODOS = "";

/** "Elige tu escenario": filtros por tipo de destino (la etiqueta del proyecto) y una tarjeta editorial por destino. */
export function Destinos({ seccion, proyectos, reservables, onReservar, alojamientos = [] }: Props) {
  const [filtro, setFiltro] = useState(TODOS);

  if (proyectos.length === 0) return null;

  const tipos = Array.from(new Set(proyectos.map(p => p.etiqueta.trim()).filter(Boolean)));
  // Si el admin cambia las etiquetas con la página abierta, un filtro que ya no existe vuelve a "Todos".
  const activo = tipos.includes(filtro) ? filtro : TODOS;
  const visibles = proyectos.filter(p => activo === TODOS || p.etiqueta.trim() === activo);
  const opciones = [TODOS, ...tipos];

  return (
    <section className="escenas section-pad" id="destinos">
      <div className="page-width">
        <Revelar className="escenas__cabeza">
          <div>
            <div className="eyebrow">{seccion.etiqueta}</div>
            <h2>
              <RichTitle text={seccion.titulo} />
            </h2>
          </div>
          {seccion.texto && (
            <p>
              <RichTitle text={seccion.texto} />
            </p>
          )}
        </Revelar>

        <Revelar className="escenas__barra" retraso={0.08}>
          {tipos.length > 1 ? (
            <LayoutGroup id="destinos-filtro">
              <div className="escenas__filtros" role="group" aria-label={TEXTOS.destinosFiltros}>
                {opciones.map(tipo => {
                  const sel = tipo === activo;
                  return (
                    <button key={tipo || "todos"} type="button" aria-pressed={sel} className={sel ? "is-activo" : undefined} onClick={() => setFiltro(tipo)}>
                      {tipo || TEXTOS.filtroTodos}
                      {sel && <motion.span className="escenas__marca" layoutId="destinos-marca" transition={{ duration: 0.5, ease: EASE }} />}
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          ) : (
            <span />
          )}
          <span className="escenas__conteo" aria-live="polite">
            {TEXTOS.conteoDestinos(visibles.length)}
          </span>
        </Revelar>

        <motion.div className="escenas__grid" layout data-count={visibles.length}>
          <AnimatePresence mode="popLayout" initial={false}>
            {visibles.map(p => {
              const indice = proyectos.indexOf(p);
              const reservable = reservables.has(p.id);
              const enlace = reservable ? "#reservas" : p.urlReserva;
              return (
                <motion.article
                  key={p.id}
                  layout
                  className="escena"
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3, ease: EASE } }}
                  transition={{ duration: 0.7, ease: EASE, delay: Math.min(indice, 3) * 0.06 }}
                >
                  <TarjetaEscena
                    datos={{ ...p, foto: p.imagenes[0] }}
                    indice={indice}
                    enlace={enlace}
                    onElegir={reservable ? () => onReservar(p.id) : undefined}
                  />
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence initial={false}>
          {visibles.map(p => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <TarjetasAlojamientos alojamientos={alojamientos} proyectoId={p.id} titulo={TEXTOS.alojamiento.enDestino(p.nombre)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
