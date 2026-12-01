import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TEXTOS } from "../textos";

/**
 * Barra fija de reserva (solo móvil, el CSS la oculta en pantallas anchas): aparece al pasar el hero y se
 * esconde mientras la sección de reservas está en pantalla.
 */
export function BarraInferiorHome({ texto, href }: { texto: string; href: string }) {
  const [pasoHero, setPasoHero] = useState(false);
  const [enReservas, setEnReservas] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    const reservas = document.getElementById("reservas");
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const oHero = new IntersectionObserver(([e]) => setPasoHero(!e.isIntersecting));
    oHero.observe(hero);
    const oRes = reservas ? new IntersectionObserver(([e]) => setEnReservas(e.isIntersecting)) : null;
    if (reservas) oRes?.observe(reservas);
    return () => {
      oHero.disconnect();
      oRes?.disconnect();
    };
  }, []);

  const visible = pasoHero && !enReservas;
  return (
    <nav className={`home-barra${visible ? " is-visible" : ""}`} aria-label={TEXTOS.barraInferiorAria} aria-hidden={!visible}>
      <a className="pill-cta" href={href} tabIndex={visible ? 0 : -1}>
        <span>{texto}</span>
        <i aria-hidden="true">
          <ArrowRight size={18} />
        </i>
      </a>
    </nav>
  );
}
