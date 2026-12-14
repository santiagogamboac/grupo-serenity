import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { amenidadesConocidas } from "@/lib/amenidades";
import { formatoPesos } from "@/lib/reservas";
import type { AlojamientoPublico } from "@/lib/types";
import { TEXTOS } from "../textos";

const T = TEXTOS.alojamiento;

/** Alojamientos reservables de un destino, como tarjetas editoriales (foto, nombre, datos en texto y precio). */
export function TarjetasAlojamientos({
  alojamientos,
  proyectoId,
  excluirId,
  titulo,
}: {
  alojamientos: AlojamientoPublico[];
  proyectoId: number;
  excluirId?: number;
  titulo?: string;
}) {
  const lista = alojamientos.filter(a => a.proyectoId === proyectoId && a.id !== excluirId);
  if (lista.length === 0) return null;

  return (
    <div className="aloj-tarjetas">
      {titulo && <h3 className="aloj-tarjetas__titulo">{titulo}</h3>}
      <ul className="aloj-tarjetas__lista">
        {lista.map(a => {
          const foto = a.imagen?.url ?? a.imagenes[0]?.url;
          // Capacidad, habitaciones y baños; si faltan, las primeras amenidades. Solo texto, sin iconos.
          const datos = [T.capacidad(a.capacidad)];
          if (a.habitaciones > 0) datos.push(T.habitaciones(a.habitaciones));
          if (a.banos > 0) datos.push(T.banos(a.banos));
          for (const am of amenidadesConocidas(a.amenidades ?? [])) {
            if (datos.length >= 3) break;
            datos.push(am.etiqueta);
          }
          return (
            <li key={a.id}>
              <Link className="aloj-tarjeta" href={`/alojamientos/${a.id}`}>
                <span className="aloj-tarjeta__foto">
                  {foto && <img src={foto} alt="" loading="lazy" decoding="async" />}
                </span>
                <span className="aloj-tarjeta__info">
                  <strong>{a.nombre}</strong>
                  <span className="aloj-tarjeta__datos">{datos.slice(0, 3).join(" · ")}</span>
                  <span className="aloj-tarjeta__pie">
                    <span className="aloj-tarjeta__precio">
                      {T.desde} <b>{formatoPesos(a.precioNoche)}</b> {T.porNoche}
                    </span>
                    <span className="aloj-tarjeta__ir" aria-hidden="true">
                      <ArrowRight size={18} />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
