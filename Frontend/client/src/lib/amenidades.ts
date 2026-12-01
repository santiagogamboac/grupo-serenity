import {
  Baby,
  Bath,
  Car,
  CookingPot,
  Flame,
  Mountain,
  PawPrint,
  Puzzle,
  ShowerHead,
  Snowflake,
  Tv,
  WashingMachine,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";

export interface Amenidad {
  etiqueta: string;
  icono: LucideIcon;
}

/**
 * Amenidades de un alojamiento: claves de Serenity.Domain.Catalogos.Amenidades.
 * Si se agrega una clave en el backend, se agrega aquí su etiqueta e ícono (y viceversa).
 * El orden de las entradas es el orden en que se ofrecen en el panel.
 */
export const AMENIDADES: Record<string, Amenidad> = {
  piscina: { etiqueta: "Piscina", icono: Waves },
  cocina: { etiqueta: "Cocina equipada", icono: CookingPot },
  parqueadero: { etiqueta: "Parqueadero", icono: Car },
  wifi: { etiqueta: "Wi-Fi", icono: Wifi },
  aire_acondicionado: { etiqueta: "Aire acondicionado", icono: Snowflake },
  cuna: { etiqueta: "Cuna disponible", icono: Baby },
  mascotas: { etiqueta: "Admite mascotas", icono: PawPrint },
  bbq: { etiqueta: "Zona de BBQ", icono: Flame },
  tv: { etiqueta: "TV", icono: Tv },
  lavadora: { etiqueta: "Lavadora", icono: WashingMachine },
  agua_caliente: { etiqueta: "Agua caliente", icono: ShowerHead },
  zona_juegos: { etiqueta: "Zona de juegos", icono: Puzzle },
  vista: { etiqueta: "Vista panorámica", icono: Mountain },
  jacuzzi: { etiqueta: "Jacuzzi", icono: Bath },
};

export const CLAVES_AMENIDADES = Object.keys(AMENIDADES);

/** Solo las claves conocidas (una clave nueva del backend sin mapa no debe romper la ficha). */
export const amenidadesConocidas = (claves: readonly string[]) =>
  claves.filter(k => k in AMENIDADES).map(k => ({ clave: k, ...AMENIDADES[k] }));
