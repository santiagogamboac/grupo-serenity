import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { hoyIso, sumarDias, validarBusqueda, type ErrorBusqueda } from "@/lib/reservas";
import type { AlojamientoPublico, ProyectoPublico } from "@/lib/types";
import { TEXTOS } from "../textos";

const T = TEXTOS.barraReserva;

export interface BusquedaReserva {
  proyectoId: number;
  llegada?: string;
  salida?: string;
  huespedes: number;
}

/** Búsqueda rápida del hero: destino, fechas y huéspedes; prellena la reserva en línea. */
export function BarraReserva({
  proyectos,
  alojamientos,
  onBuscar,
}: {
  proyectos: ProyectoPublico[];
  alojamientos: AlojamientoPublico[];
  onBuscar: (b: BusquedaReserva) => void;
}) {
  const id = useId();
  const destinos = useMemo(
    () => proyectos.filter(p => alojamientos.some(a => a.proyectoId === p.id)),
    [proyectos, alojamientos]
  );
  const [proyectoId, setProyectoId] = useState(destinos[0]?.id ?? 0);
  const [llegada, setLlegada] = useState("");
  const [salida, setSalida] = useState("");
  const [huespedes, setHuespedes] = useState(2);
  const [error, setError] = useState<ErrorBusqueda>(null);

  if (destinos.length === 0) return null;

  const hoy = hoyIso();
  const capacidad = Math.max(
    1,
    ...alojamientos.filter(a => a.proyectoId === proyectoId).map(a => a.capacidad)
  );
  const mensaje =
    error === "llegada"
      ? T.errorLlegada
      : error === "salida"
        ? T.errorSalida
        : error === "incompleta"
          ? T.errorIncompleta
          : null;

  const cambiarLlegada = (v: string) => {
    setLlegada(v);
    setError(null);
    // La salida debe ser posterior: si quedó antes o igual, se limpia.
    if (salida && v && salida <= v) setSalida("");
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validarBusqueda(llegada, salida, hoy);
    setError(err);
    if (err) return;
    onBuscar({
      proyectoId,
      llegada: llegada || undefined,
      salida: salida || undefined,
      huespedes: Math.min(huespedes, capacidad),
    });
  };

  return (
    <form className="barra-reserva" onSubmit={enviar} aria-label={T.aria} noValidate>
      <div className="barra-reserva__campos">
        {destinos.length > 1 && (
          <div className="barra-reserva__campo">
            <label htmlFor={`${id}-destino`}>{T.destino}</label>
            <select id={`${id}-destino`} value={proyectoId} onChange={e => setProyectoId(Number(e.target.value))}>
              {destinos.map(p => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="barra-reserva__campo">
          <label htmlFor={`${id}-llegada`}>{T.llegada}</label>
          <input
            id={`${id}-llegada`}
            type="date"
            min={hoy}
            value={llegada}
            onChange={e => cambiarLlegada(e.target.value)}
            aria-invalid={error === "llegada" || (error === "incompleta" && !llegada)}
            aria-describedby={mensaje ? `${id}-error` : undefined}
          />
        </div>
        <div className="barra-reserva__campo">
          <label htmlFor={`${id}-salida`}>{T.salida}</label>
          <input
            id={`${id}-salida`}
            type="date"
            min={llegada ? sumarDias(llegada, 1) : sumarDias(hoy, 1)}
            value={salida}
            onChange={e => {
              setSalida(e.target.value);
              setError(null);
            }}
            aria-invalid={error === "salida" || (error === "incompleta" && !salida)}
            aria-describedby={mensaje ? `${id}-error` : undefined}
          />
        </div>
        <div className="barra-reserva__campo">
          <label htmlFor={`${id}-huespedes`}>{T.huespedes}</label>
          <select
            id={`${id}-huespedes`}
            value={Math.min(huespedes, capacidad)}
            onChange={e => setHuespedes(Number(e.target.value))}
            aria-describedby={`${id}-ayuda`}
          >
            {Array.from({ length: capacidad }, (_, i) => i + 1).map(n => (
              <option key={n} value={n}>
                {TEXTOS.form.huesped(n)}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="barra-reserva__boton">
          <Search size={18} aria-hidden="true" />
          <span>{T.boton}</span>
        </button>
      </div>
      <p className="barra-reserva__ayuda" id={`${id}-ayuda`}>
        {T.huespedesAyuda}
      </p>
      {mensaje && (
        <p className="barra-reserva__error" id={`${id}-error`} role="alert">
          {mensaje}
        </p>
      )}
    </form>
  );
}
