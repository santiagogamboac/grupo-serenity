import { useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { RichTitle } from "@/components/RichTitle";
import { iconoDe } from "@/lib/icons";
import { pad2 } from "@/lib/rich";
import type { AlojamientoPublico, DestinosContenido, ProyectoPublico } from "@/lib/types";
import { TarjetasAlojamientos } from "../alojamiento/TarjetasAlojamientos";
import { TEXTOS } from "../textos";

interface Props {
  seccion: DestinosContenido;
  proyectos: ProyectoPublico[];
  /** Proyectos con alojamientos que se reservan en el sitio: su botón lleva a #reservas con el destino elegido. */
  reservables: Set<number>;
  onReservar: (proyectoId: number) => void;
  /** Alojamientos reservables: los del destino activo se listan con enlace a su detalle. */
  alojamientos?: AlojamientoPublico[];
}

export function Destinos({ seccion, proyectos, reservables, onReservar, alojamientos = [] }: Props) {
  const [seleccion, setSeleccion] = useState(0);

  if (proyectos.length === 0) return null;

  // Si el admin despublica proyectos mientras la página está abierta, el índice se ajusta.
  const total = proyectos.length;
  const indice = Math.min(seleccion, total - 1);
  const activo = proyectos[indice];
  const mover = (paso: number) => setSeleccion((indice + paso + total) % total);

  return (
    <section className="scene-section section-pad" id="destinos">
      <div className="page-width">
        <div className="scene-head" data-aparecer>
          <div>
            <div className="eyebrow">{seccion.etiqueta}</div>
            <h2>
              <RichTitle text={seccion.titulo} />
            </h2>
          </div>
          <div className="scene-side">
            {seccion.texto && (
              <p>
                <RichTitle text={seccion.texto} />
              </p>
            )}
            {total > 1 && (
              <div
                className="scene-seg"
                role="tablist"
                aria-label={TEXTOS.destinosAria}
                style={{ "--n": total, "--i": indice } as CSSProperties}
              >
                <span className="scene-seg__marca" aria-hidden="true" />
                {proyectos.map((p, i) => {
                  const Icono = iconoDe(p.icono);
                  const miniatura = p.imagenes[0];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      id={`destino-tab-${p.id}`}
                      className={i === indice ? "is-active" : ""}
                      onClick={() => setSeleccion(i)}
                      role="tab"
                      aria-selected={i === indice}
                      aria-controls={`destino-panel-${p.id}`}
                    >
                      <span className="scene-seg__foto" aria-hidden="true">
                        {miniatura ? <img src={miniatura.url} alt="" loading="lazy" decoding="async" /> : <Icono size={20} />}
                      </span>
                      <span className="scene-seg__texto">
                        <strong>{p.etiqueta}</strong>
                        <span>{p.nombre}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div data-aparecer>
          <div className={`scene-card scene-card--${indice % 2 ? "b" : "a"}`}>
            {proyectos.map((p, i) => {
              const visible = i === indice;
              const foto = p.imagenes[0];
              const reservable = reservables.has(p.id);
              const enlace = reservable ? "#reservas" : p.urlReserva;
              return (
                <div
                  key={p.id}
                  id={`destino-panel-${p.id}`}
                  className={`scene-panel scene-panel--${i % 2 ? "b" : "a"} ${visible ? "is-active" : ""}`}
                  role={total > 1 ? "tabpanel" : undefined}
                  aria-labelledby={total > 1 ? `destino-tab-${p.id}` : undefined}
                  aria-hidden={!visible}
                >
                  <div className="scene-copy">
                    <div className="scene-label">{p.ubicacionEtiqueta}</div>
                    <h3>{p.titulo}</h3>
                    <span className="scene-linea" aria-hidden="true" />
                    <p>{p.descripcion}</p>
                    {(p.metaLugar || p.metaEstancia) && (
                      <ul className="scene-meta">
                        {p.metaLugar && (
                          <li>
                            <MapPin size={20} strokeWidth={1.8} aria-hidden="true" /> {p.metaLugar}
                          </li>
                        )}
                        {p.metaEstancia && (
                          <li>
                            <CalendarDays size={20} strokeWidth={1.8} aria-hidden="true" /> {p.metaEstancia}
                          </li>
                        )}
                      </ul>
                    )}
                    {enlace && (
                      <a className="pill-cta pill-cta--grande" href={enlace} onClick={reservable ? () => onReservar(p.id) : undefined}>
                        <span>{p.ctaTexto}</span>
                        <i aria-hidden="true">
                          <ArrowRight size={18} />
                        </i>
                      </a>
                    )}
                  </div>
                  <div className="scene-visual">
                    {foto && <img src={foto.url} alt={foto.textoAlt} loading="lazy" decoding="async" />}
                    <div className="scene-controles">
                      <span className="photo-chip">
                        {seccion.chipMarca}
                        <strong>
                          {pad2(i + 1)} / {pad2(total)}
                        </strong>
                      </span>
                      {total > 1 && (
                        <>
                          <button type="button" className="foto-nav" onClick={() => mover(-1)} aria-label={TEXTOS.destinoAnterior}>
                            <ArrowLeft size={18} />
                          </button>
                          <button type="button" className="foto-nav" onClick={() => mover(1)} aria-label={TEXTOS.destinoSiguiente}>
                            <ArrowRight size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <TarjetasAlojamientos alojamientos={alojamientos} proyectoId={activo.id} titulo={TEXTOS.alojamiento.enEsteDestino} />
        </div>
      </div>
    </section>
  );
}
