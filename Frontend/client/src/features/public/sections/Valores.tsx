import { RichTitle } from "@/components/RichTitle";
import { iconoDe } from "@/lib/icons";
import { pad2 } from "@/lib/rich";
import type { ProyectoPublico, ValoresContenido, ValorPublico } from "@/lib/types";

const CLASE_VARIANTE: Record<ValorPublico["variante"], string> = {
  normal: "bento-card--durazno",
  alta: "bento-card--menta",
  ancha: "bento-card--claro",
};

/** Fotos de los destinos (sin repetir) para ilustrar las tarjetas. */
function fotosDe(proyectos: ProyectoPublico[]) {
  const vistas = new Set<string>();
  return proyectos.flatMap(p => p.imagenes).filter(img => !vistas.has(img.url) && vistas.add(img.url));
}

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
  // La tarjeta grande es el valor marcado como "ancha" en el panel (o el primero si no hay ninguno).
  const principal = valores.find(v => v.variante === "ancha") ?? valores[0];
  const ordenados = principal ? [principal, ...valores.filter(v => v !== principal)] : [];
  const lugares = proyectos.map(p => p.nombre).join(" · ");

  return (
    <section className="values-section section-pad">
      <svg className="values-palma" aria-hidden="true" viewBox="0 0 300 300">
        <path d="M290 10 C220 40 170 90 140 160 C190 110 240 80 290 70 Z" />
        <path d="M290 10 C230 70 210 140 210 220 C240 150 270 110 300 90 Z" />
        <path d="M290 10 C200 20 130 50 70 110 C140 80 210 60 280 50 Z" />
        <path d="M290 10 C190 0 110 0 30 40 C110 30 200 30 285 30 Z" />
        <path d="M290 10 C260 90 260 170 280 260 C290 180 295 110 300 60 Z" />
      </svg>
      <div className="page-width">
        <div className="section-heading section-heading--split" data-aparecer>
          <div>
            <div className="eyebrow">{seccion.etiqueta}</div>
            <h2>
              <RichTitle text={seccion.titulo} />
            </h2>
          </div>
          {seccion.texto && <p>{seccion.texto}</p>}
        </div>
        {ordenados.length > 0 && (
          <div className="bento cascada" data-aparecer data-count={Math.min(ordenados.length, 5)}>
            {ordenados.map((v, i) => {
              const Icono = iconoDe(v.icono);
              const foto = fotos.length > 0 ? fotos[i % fotos.length] : null;
              const esPrincipal = i === 0;
              return (
                <article
                  key={v.id}
                  className={`bento-card ${esPrincipal ? "bento-card--principal" : CLASE_VARIANTE[v.variante] ?? ""} ${foto ? "" : "bento-card--sin-foto"}`}
                >
                  {foto && (
                    <div className="bento-foto">
                      <img src={foto.url} alt={foto.textoAlt} loading="lazy" decoding="async" />
                      {esPrincipal && lugares && (
                        <span className="bento-lugares">
                          <i aria-hidden="true" />
                          {lugares}
                        </span>
                      )}
                      <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none">
                        <path d={i % 2 ? "M0 26 C90 50 170 4 250 30 S360 52 400 30 L400 60 L0 60 Z" : "M0 34 C70 8 150 58 230 30 S350 6 400 26 L400 60 L0 60 Z"} />
                      </svg>
                    </div>
                  )}
                  <div className="bento-cuerpo">
                    <span className="bento-icono">
                      <Icono size={esPrincipal ? 24 : 22} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <h3>{v.titulo}</h3>
                    <span className="bento-linea" aria-hidden="true" />
                    <div className="bento-pie">
                      <p>{v.descripcion}</p>
                      <span aria-hidden="true">{pad2(i + 1)}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
