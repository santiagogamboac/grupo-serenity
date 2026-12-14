import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { RichTitle } from "@/components/RichTitle";
import type { ResenaPublica, ResenasContenido } from "@/lib/types";
import { EASE, Revelar } from "../motion";
import { TEXTOS } from "../textos";

function Estrellas({ cantidad, size }: { cantidad: number; size: number }) {
  return (
    <div className="stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} size={size} fill={n <= cantidad ? "currentColor" : "none"} />
      ))}
    </div>
  );
}

export function Resenas({ seccion, resenas }: { seccion: ResenasContenido; resenas: ResenaPublica[] }) {
  const [actual, setActual] = useState(0);
  const total = resenas.length;
  const indice = total > 0 ? Math.min(actual, total - 1) : 0;
  const mover = (paso: number) => setActual(i => (Math.min(i, total - 1) + paso + total) % total);

  return (
    <section className="reviews-section section-pad" id="resenas">
      <div className="page-width reviews-layout">
        <Revelar className="reviews-intro">
          <div className="eyebrow">{seccion.etiqueta}</div>
          <h2>
            <RichTitle text={seccion.titulo} />
          </h2>
          {seccion.calificacion && (
            <div className="rating">
              <strong>{seccion.calificacion}</strong>
              <div>
                <Estrellas cantidad={Math.round(Number.parseFloat(seccion.calificacion.replace(",", ".")) || 5)} size={16} />
                <span>{seccion.detalle}</span>
              </div>
            </div>
          )}
          {seccion.enlaceUrl && (
            <a className="pill-cta pill-cta--glass" href={seccion.enlaceUrl} target="_blank" rel="noopener noreferrer">
              <span>{seccion.enlaceTexto}</span>
              <i aria-hidden="true">
                <ArrowRight size={16} />
              </i>
            </a>
          )}
        </Revelar>

        {total > 0 && (
          <Revelar
            className="review-carousel glass-card"
            retraso={0.1}
            role="region"
            aria-roledescription="carousel"
            aria-label={TEXTOS.resenasAria}
          >
            <div className="review-stage" aria-live="polite">
              {/* Copias invisibles: el escenario toma la altura de la reseña más larga y no salta al cambiar. */}
              {resenas.map(r => (
                <div key={r.id} className="review-slide review-slide--medida" aria-hidden="true">
                  <p>{r.texto}</p>
                  <div className="review-author">
                    <div className="avatar" />
                    <div>
                      <strong>{r.autor}</strong>
                      <span>{r.contexto}</span>
                    </div>
                  </div>
                </div>
              ))}
              <AnimatePresence mode="wait" initial={false}>
                {resenas[indice] && (
                  <motion.article
                    key={resenas[indice].id}
                    className="review-slide"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={TEXTOS.resenaN(indice + 1, total)}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <p>{resenas[indice].texto}</p>
                    <div className="review-author">
                      <div className={`avatar avatar--${(indice % 3) + 1}`} aria-hidden="true">
                        {resenas[indice].autor.charAt(0)}
                      </div>
                      <div>
                        <strong>{resenas[indice].autor}</strong>
                        <span>{resenas[indice].contexto}</span>
                      </div>
                      <Estrellas cantidad={resenas[indice].calificacion} size={14} />
                    </div>
                  </motion.article>
                )}
              </AnimatePresence>
            </div>
            {total > 1 && (
              <div className="review-controls">
                <button type="button" className="icon-glass" onClick={() => mover(-1)} aria-label={TEXTOS.resenaAnterior}>
                  <ChevronLeft size={20} />
                </button>
                <div className="review-dots" aria-hidden="true">
                  {resenas.map((r, i) => (
                    <span key={r.id} className={i === indice ? "is-activa" : undefined}>{i === indice && <motion.i layoutId="resena-punto" transition={{ duration: 0.45, ease: EASE }} />}</span>
                  ))}
                </div>
                <button type="button" className="icon-glass" onClick={() => mover(1)} aria-label={TEXTOS.resenaSiguiente}>
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </Revelar>
        )}
      </div>
    </section>
  );
}
