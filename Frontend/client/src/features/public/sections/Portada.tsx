import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { RichTitle } from "@/components/RichTitle";
import { pad2, plainRich } from "@/lib/rich";
import type {
  HeroContenido,
  IntroContenido,
  ProyectoPublico,
  ResenaPublica,
  ResenasContenido,
  ValorPublico,
} from "@/lib/types";
import { EASE, escalonado, Revelar, subir } from "../motion";
import { TEXTOS } from "../textos";

export function Portada({
  hero,
  resenas,
  opiniones,
  proyectos,
  valores,
  eslogan,
  cabecera,
}: {
  hero: HeroContenido;
  resenas: ResenasContenido;
  opiniones: ResenaPublica[];
  proyectos: ProyectoPublico[];
  valores: ValorPublico[];
  eslogan: string;
  cabecera: ReactNode;
}) {
  const sello = [hero.selloLinea1, hero.selloCentral].filter(Boolean).join(" ");
  const estrellas = Math.round(Number.parseFloat(resenas.calificacion.replace(",", ".")) || 5);
  // Cinta inferior: nombres de destinos, valores y eslogan (todo sale del contenido administrable).
  const cinta = [...proyectos.map(p => p.nombre), ...valores.map(v => v.titulo), plainRich(eslogan)].filter(Boolean);

  // Paralaje suave de la foto mientras la portada sale de pantalla (apagado con "reducir movimiento").
  const seccion = useRef<HTMLElement>(null);
  const reducir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: seccion, offset: ["start start", "end start"] });
  const desplazamiento = useTransform(scrollYProgress, [0, 1], ["0%", reducir ? "0%" : "12%"]);

  return (
    <section className="hero" id="inicio" ref={seccion}>
      {cabecera}

      <div className="hero-row">
        <motion.div className="hero-content" initial="oculto" animate="visible" variants={escalonado(0.1, 0.15)}>
          {hero.kicker && (
            <motion.div className="hero-kicker" variants={subir}>
              <span aria-hidden="true" />
              {hero.kicker}
            </motion.div>
          )}
          <motion.h1 variants={subir}>
            <RichTitle text={hero.titulo} />
          </motion.h1>
          {hero.texto && (
            <motion.p className="hero-copy" variants={subir}>
              {hero.texto}
            </motion.p>
          )}
          <motion.div className="hero-acciones" variants={subir}>
            <a className="pill-cta pill-cta--grande hero-cta" href={hero.ctaPrimarioHref}>
              <span>{hero.ctaPrimarioTexto}</span>
              <i aria-hidden="true">
                <ArrowRight size={18} />
              </i>
            </a>
            {hero.ctaSecundarioTexto && (
              <a className="hero-enlace" href={hero.ctaSecundarioHref}>
                {hero.ctaSecundarioTexto}
                <ArrowDown size={15} aria-hidden="true" />
              </a>
            )}
          </motion.div>
          {resenas.calificacion && (
            <motion.div className="hero-prueba" variants={subir}>
              {opiniones.length > 0 && (
                <div className="hero-avatares" aria-hidden="true">
                  {opiniones.slice(0, 3).map((o, i) => (
                    <span key={o.id} className={`avatar avatar--${(i % 3) + 1}`}>
                      {o.autor.charAt(0)}
                    </span>
                  ))}
                </div>
              )}
              <div>
                <div className="hero-nota">
                  <strong>{resenas.calificacion}</strong>
                  <span className="stars" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star key={n} size={12} fill={n <= estrellas ? "currentColor" : "none"} />
                    ))}
                  </span>
                </div>
                <span>{resenas.detalle}</span>
              </div>
            </motion.div>
          )}
        </motion.div>

        <motion.figure
          className="hero-figura"
          initial={{ opacity: 0, clipPath: "inset(8% 6% 8% 6% round 28px)" }}
          animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 28px)", transitionEnd: { clipPath: "none" } }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.2 }}
        >
          <div className="hero-figura__foto">
            {hero.imagenPrincipal && (
              <motion.img
                src={hero.imagenPrincipal.url}
                alt={hero.imagenPrincipalAlt}
                fetchPriority="high"
                style={{ y: desplazamiento }}
                initial={{ scale: 1.14 }}
                animate={{ scale: 1.06 }}
                transition={{ duration: 2.2, ease: EASE, delay: 0.2 }}
              />
            )}
          </div>
          {sello || hero.selloLinea3 ? (
            <motion.div
              className="hero-chip"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 1 }}
            >
              <span>
                {sello && <strong>{sello}</strong>}
                {hero.selloLinea3 && <em>{hero.selloLinea3}</em>}
              </span>
            </motion.div>
          ) : (
            proyectos.length > 0 && (
              <div className="hero-chip hero-chip--destinos">
                <strong>
                  {pad2(proyectos.length)} {hero.notaDestinos}
                </strong>
              </div>
            )
          )}
        </motion.figure>
      </div>


      {cinta.length > 0 && (
        <div className="hero-cinta" aria-hidden="true">
          <div className="hero-cinta__pista">
            {[0, 1].map(vuelta =>
              cinta.map((texto, i) => (
                <span key={`${vuelta}-${i}`}>
                  {texto}
                  <i />
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}

interface Diapositiva {
  url: string;
  alt: string;
  lugar: string;
}

/** Fotos del pase de "La experiencia": la secundaria de la portada y la primera de cada destino, sin repetir. */
function diapositivasDe(hero: HeroContenido, proyectos: ProyectoPublico[]): Diapositiva[] {
  const fotos: Diapositiva[] = [];
  if (hero.imagenSecundaria) fotos.push({ url: hero.imagenSecundaria.url, alt: hero.imagenSecundariaAlt, lugar: "" });
  for (const p of proyectos) {
    const img = p.imagenes[0];
    if (img && !fotos.some(f => f.url === img.url)) fotos.push({ url: img.url, alt: img.textoAlt, lugar: p.nombre });
  }
  return fotos.slice(0, 5);
}

export function Experiencia({
  intro,
  hero,
  proyectos,
  valores,
}: {
  intro: IntroContenido;
  hero: HeroContenido;
  proyectos: ProyectoPublico[];
  valores: ValorPublico[];
}) {
  const fotos = diapositivasDe(hero, proyectos);
  const [actual, setActual] = useState(0);
  const total = fotos.length;
  const indice = total > 0 ? Math.min(actual, total - 1) : 0;
  const mover = (paso: number) => setActual(i => (Math.min(i, total - 1) + paso + total) % total);
  const foto = fotos[indice];
  const rasgos = valores.slice(0, 3);

  return (
    <section className="xp-section" id="experiencia">
      <div className="page-width xp-wrap">
        <Revelar className="xp-text">
          <div className="eyebrow">{intro.etiqueta}</div>
          <h2>
            <RichTitle text={intro.titulo} />
          </h2>
          <p className="xp-lead">{intro.lead}</p>
          <p>{intro.texto}</p>
          {rasgos.length > 0 && (
            <ul className="xp-rasgos">
              {rasgos.map((v, i) => (
                <li key={v.id} className="xp-rasgo">
                  <span aria-hidden="true">{pad2(i + 1)}</span>
                  {v.titulo}
                </li>
              ))}
            </ul>
          )}
          {intro.enlaceTexto && (
            <a className="pill-cta pill-cta--grande" href={intro.enlaceHref}>
              <span>{intro.enlaceTexto}</span>
              <i aria-hidden="true">
                <ArrowRight size={18} />
              </i>
            </a>
          )}
        </Revelar>

        <Revelar className="xp-media" retraso={0.12}>
          <AnimatePresence initial={false}>
            {foto && (
              <motion.img
                key={foto.url}
                src={foto.url}
                alt={foto.alt}
                loading="lazy"
                decoding="async"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: EASE }}
              />
            )}
          </AnimatePresence>
          <div className="xp-media__sombra" aria-hidden="true" />
          <AnimatePresence mode="wait">
            {foto?.lugar && (
              <motion.div
                className="xp-lugar"
                key={foto.lugar}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                {foto.lugar}
              </motion.div>
            )}
          </AnimatePresence>
          {intro.cita && (
            <blockquote className="xp-cita">
              <p>{intro.cita}</p>
              {intro.firma && <cite>{intro.firma}</cite>}
            </blockquote>
          )}
          {total > 1 && (
            <div className="xp-navs">
              <span className="xp-contador" aria-hidden="true">
                {pad2(indice + 1)} / {pad2(total)}
              </span>
              <button type="button" className="foto-nav" onClick={() => mover(-1)} aria-label={TEXTOS.anterior}>
                <ChevronLeft size={18} />
              </button>
              <button type="button" className="foto-nav" onClick={() => mover(1)} aria-label={TEXTOS.siguiente}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </Revelar>
      </div>
    </section>
  );
}
