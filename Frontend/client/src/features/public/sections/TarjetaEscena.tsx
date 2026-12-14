import { ArrowRight } from "lucide-react";
import { pad2 } from "@/lib/rich";

/** Datos que pinta la tarjeta: los del destino público (y los del formulario del panel, para la vista previa). */
export interface DatosEscena {
  nombre: string;
  etiqueta: string;
  ubicacionEtiqueta: string;
  titulo: string;
  descripcion: string;
  metaLugar: string;
  metaEstancia: string;
  ctaTexto: string;
  foto?: { url: string; textoAlt: string };
}

/**
 * Contenido de una tarjeta de "Elige tu escenario" (foto con el tipo y placa de texto montada sobre la foto).
 * La usa la landing (dentro de un `motion.article.escena`) y la vista previa del panel, para que se vean iguales.
 */
export function TarjetaEscena({
  datos,
  indice,
  enlace,
  onElegir,
}: {
  datos: DatosEscena;
  indice: number;
  /** Destino del botón; sin enlace no hay botón ni foto clicable. */
  enlace?: string | null;
  onElegir?: () => void;
}) {
  const foto = (
    <>
      {datos.foto && <img src={datos.foto.url} alt={datos.foto.textoAlt} loading="lazy" decoding="async" />}
      {datos.etiqueta && <span className="escena__tipo">{datos.etiqueta}</span>}
    </>
  );

  return (
    <>
      {enlace ? (
        <a className="escena__foto" href={enlace} onClick={onElegir} tabIndex={-1} aria-hidden="true">
          {foto}
        </a>
      ) : (
        <div className="escena__foto">{foto}</div>
      )}
      <div className="escena__cuerpo">
        <div className="escena__titulo">
          <div>
            {datos.ubicacionEtiqueta && <span className="escena__region">{datos.ubicacionEtiqueta}</span>}
            <h3>{datos.nombre}</h3>
          </div>
          <span className="escena__indice" aria-hidden="true">
            {pad2(indice + 1)}
          </span>
        </div>
        {datos.titulo && <p className="escena__lema">{datos.titulo}</p>}
        {datos.descripcion && <p className="escena__texto">{datos.descripcion}</p>}
        {(datos.metaLugar || datos.metaEstancia) && (
          <p className="escena__meta">{[datos.metaLugar, datos.metaEstancia].filter(Boolean).join(" · ")}</p>
        )}
        {enlace && datos.ctaTexto && (
          <a className="escena__enlace" href={enlace} onClick={onElegir}>
            {datos.ctaTexto} <ArrowRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </>
  );
}
