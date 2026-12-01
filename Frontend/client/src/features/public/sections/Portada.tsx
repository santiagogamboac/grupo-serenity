import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, MapPin, Sparkles, Star } from "lucide-react";
import { RichTitle } from "@/components/RichTitle";
import { iconoDe } from "@/lib/icons";
import { pad2, plainRich } from "@/lib/rich";
import type {
  HeroContenido,
  IntroContenido,
  ProyectoPublico,
  ResenaPublica,
  ResenasContenido,
  ValorPublico,
} from "@/lib/types";
import { TEXTOS } from "../textos";

/** Estrella de cuatro puntas de la marca (kicker de la portada y separador de la cinta). */
function Destello({ size = 12 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" />
    </svg>
  );
}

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

  return (
    <section className="hero" id="inicio">
      <svg className="hero-anillos" aria-hidden="true" viewBox="0 0 800 800" fill="none">
        <circle cx="400" cy="400" r="398" stroke="rgba(240,207,154,0.22)" />
        <circle cx="400" cy="400" r="320" stroke="rgba(240,207,154,0.16)" />
        <circle cx="400" cy="400" r="242" stroke="rgba(240,207,154,0.12)" />
        <circle cx="400" cy="2" r="5" fill="#f0cf9a" />
      </svg>
      <div className="hero-halo" aria-hidden="true" />
      <div className="hero-brillo" aria-hidden="true" />
      {cabecera}

      <div className="hero-row">
        <div className="hero-content">
          {hero.kicker && (
            <div className="hero-kicker">
              <span aria-hidden="true">
                <Destello />
              </span>
              {hero.kicker}
            </div>
          )}
          <h1>
            <RichTitle text={hero.titulo} />
          </h1>
          {hero.texto && <p className="hero-copy">{hero.texto}</p>}
          <div className="hero-acciones">
            <a className="pill-cta pill-cta--grande hero-cta" href={hero.ctaPrimarioHref}>
              <span>{hero.ctaPrimarioTexto}</span>
              <i aria-hidden="true">
                <ArrowRight size={18} />
              </i>
            </a>
            {hero.ctaSecundarioTexto && (
              <a className="hero-enlace" href={hero.ctaSecundarioHref}>
                <i aria-hidden="true">
                  <ArrowDown size={14} />
                </i>
                {hero.ctaSecundarioTexto}
              </a>
            )}
          </div>
          {resenas.calificacion && (
            <div className="hero-prueba">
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
            </div>
          )}
        </div>

        <figure className="hero-figura">
          <div className="hero-figura__marco" aria-hidden="true" />
          <div className="hero-figura__puntos" aria-hidden="true" />
          <div className="hero-figura__foto">
            {hero.imagenPrincipal && (
              <img src={hero.imagenPrincipal.url} alt={hero.imagenPrincipalAlt} fetchPriority="high" />
            )}
          </div>
          {(sello || hero.selloLinea3) && (
            <div className="hero-chip">
              <i aria-hidden="true">
                <Sparkles size={20} strokeWidth={1.8} />
              </i>
              <span>
                {sello && <strong>{sello}</strong>}
                {hero.selloLinea3 && <em>{hero.selloLinea3}</em>}
              </span>
            </div>
          )}
          {proyectos.length > 0 && (
            <div className="hero-chip hero-chip--destinos">
              <i aria-hidden="true">
                <MapPin size={15} />
              </i>
              <strong>
                {pad2(proyectos.length)} {hero.notaDestinos}
              </strong>
            </div>
          )}
        </figure>
      </div>

      {cinta.length > 0 && (
        <div className="hero-cinta" aria-hidden="true">
          <div className="hero-cinta__pista">
            {[0, 1].map(vuelta =>
              cinta.map((texto, i) => (
                <span key={`${vuelta}-${i}`}>
                  {texto}
                  <Destello size={14} />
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
  const lugar = fotos[indice]?.lugar;
  const rasgos = valores.slice(0, 3);

  return (
    <section className="xp-section" id="experiencia">
      <div className="xp-wrap" data-aparecer>
        <svg className="xp-hojas" aria-hidden="true" viewBox="0 0 320 300">
          <g fill="rgba(70,60,45,0.13)">
            <path d="M40 40 C110 20 170 60 190 120 C130 130 70 100 40 40 Z" />
            <path d="M150 10 C220 0 270 40 280 100 C220 100 170 70 150 10 Z" />
            <path d="M10 130 C70 120 120 160 130 220 C70 220 30 190 10 130 Z" />
            <path d="M120 150 C180 150 220 200 220 260 C160 250 125 210 120 150 Z" />
          </g>
        </svg>
        <svg className="xp-ola" aria-hidden="true" viewBox="0 0 420 140" preserveAspectRatio="none">
          <path d="M0 40 C120 70 240 110 420 140 L0 140 Z" />
          <path className="xp-ola__linea" d="M0 30 C120 60 240 100 420 132" />
        </svg>

        <div className="xp-text">
          <div className="eyebrow">{intro.etiqueta}</div>
          <h2>
            <RichTitle text={intro.titulo} />
          </h2>
          <p className="xp-lead">{intro.lead}</p>
          <p>{intro.texto}</p>
          {intro.enlaceTexto && (
            <a className="pill-cta pill-cta--grande" href={intro.enlaceHref}>
              <span>{intro.enlaceTexto}</span>
              <i aria-hidden="true">
                <ArrowRight size={20} />
              </i>
            </a>
          )}
        </div>

        <div className="xp-media">
          {fotos.map((f, i) => (
            <img
              key={f.url}
              className={i === indice ? "is-activa" : undefined}
              src={f.url}
              alt={f.alt}
              aria-hidden={i !== indice}
              loading="lazy"
              decoding="async"
            />
          ))}
          <div className="xp-media__sombra" aria-hidden="true" />
          {lugar && (
            <div className="xp-lugar" key={lugar}>
              <MapPin size={18} aria-hidden="true" /> {lugar}
            </div>
          )}
          {intro.cita && (
            <blockquote className="xp-cita">
              <span className="quote-mark" aria-hidden="true">
                “
              </span>
              <p>{intro.cita}</p>
              {intro.firma && <cite>{intro.firma}</cite>}
            </blockquote>
          )}
          {total > 1 && (
            <div className="xp-navs">
              <button type="button" className="foto-nav" onClick={() => mover(-1)} aria-label={TEXTOS.anterior}>
                <ChevronLeft size={20} />
              </button>
              <button type="button" className="foto-nav" onClick={() => mover(1)} aria-label={TEXTOS.siguiente}>
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
        <div className="xp-brillo" aria-hidden="true" />

        {rasgos.length > 0 && (
          <ul className="xp-rasgos">
            <li className="xp-arco" aria-hidden="true">
              <svg width="115" height="480" viewBox="0 0 120 480" fill="none">
                <path d="M110 0 C20 120 20 360 110 480" stroke="#c8754e" strokeWidth="1.6" />
                <circle cx="72" cy="70" r="5" fill="#a8441f" />
                <circle cx="42" cy="240" r="5" fill="#e0b48a" />
                <circle cx="72" cy="410" r="5" fill="#f0cf9a" />
              </svg>
            </li>
            {rasgos.map(v => {
              const Icono = iconoDe(v.icono);
              return (
                <li key={v.id} className="xp-rasgo">
                  <Icono size={34} strokeWidth={1.4} aria-hidden="true" />
                  <span>{v.titulo}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
