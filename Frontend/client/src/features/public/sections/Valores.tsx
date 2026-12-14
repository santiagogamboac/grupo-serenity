import { motion } from "framer-motion";
import { RichTitle } from "@/components/RichTitle";
import { pad2 } from "@/lib/rich";
import type { ProyectoPublico, ValoresContenido, ValorPublico } from "@/lib/types";
import { Cascada, Revelar, subir } from "../motion";

/** Fotos de los destinos (sin repetir) para ilustrar las tarjetas. */
function fotosDe(proyectos: ProyectoPublico[]) {
  const vistas = new Set<string>();
  return proyectos.flatMap(p => p.imagenes).filter(img => !vistas.has(img.url) && vistas.add(img.url));
}

/**
 * Valores como columnas editoriales: foto vertical, número y texto debajo; las columnas pares bajan un poco para dar
 * ritmo de revista. En móvil se deslizan en horizontal.
 */
export function Valores({
  seccion,
  valores,
  proyectos,
}: {
  seccion: ValoresContenido;
  valores: ValorPublico[];
  proyectos: ProyectoPublico[];
}) {
  const fotos = fotosDe(proyectos);
  // El valor marcado como "ancha" en el panel abre la serie (o el primero si no hay ninguno).
  const principal = valores.find(v => v.variante === "ancha") ?? valores[0];
  const ordenados = principal ? [principal, ...valores.filter(v => v !== principal)] : [];

  return (
    <section className="values-section section-pad">
      <div className="page-width">
        <Revelar className="section-heading section-heading--split">
          <div>
            <div className="eyebrow">{seccion.etiqueta}</div>
            <h2>
              <RichTitle text={seccion.titulo} />
            </h2>
          </div>
          {seccion.texto && <p>{seccion.texto}</p>}
        </Revelar>
        {ordenados.length > 0 && (
          <Cascada className="valores" paso={0.12} data-count={Math.min(ordenados.length, 4)}>
            {ordenados.map((v, i) => {
              const foto = fotos.length > 0 ? fotos[i % fotos.length] : null;
              return (
                <motion.article key={v.id} variants={subir} className={`valor ${foto ? "" : "valor--sin-foto"}`}>
                  {foto && (
                    <div className="valor__foto">
                      <img src={foto.url} alt={foto.textoAlt} loading="lazy" decoding="async" />
                    </div>
                  )}
                  <div className="valor__texto">
                    <span className="valor__num" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                    <h3>{v.titulo}</h3>
                    {v.descripcion && <p>{v.descripcion}</p>}
                  </div>
                </motion.article>
              );
            })}
          </Cascada>
        )}
      </div>
    </section>
  );
}
