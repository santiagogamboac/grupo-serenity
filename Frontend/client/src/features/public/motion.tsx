import { motion, type HTMLMotionProps, type Variants } from "framer-motion";

/**
 * Movimiento del sitio público (framer-motion). Una sola curva y pocas duraciones para que todo se sienta de la
 * misma familia. `MotionConfig reducedMotion="user"` (en las páginas) apaga los desplazamientos si el sistema lo pide.
 */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const subir: Variants = {
  oculto: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export const escalonado = (paso = 0.08, retraso = 0): Variants => ({
  oculto: {},
  visible: { transition: { staggerChildren: paso, delayChildren: retraso } },
});

const VISTA = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Aparece (sube y se funde) la primera vez que entra en pantalla. */
export function Revelar({ retraso = 0, ...props }: HTMLMotionProps<"div"> & { retraso?: number }) {
  return (
    <motion.div
      initial="oculto"
      whileInView="visible"
      viewport={VISTA}
      variants={{
        oculto: subir.oculto,
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: retraso } },
      }}
      {...props}
    />
  );
}

/** Contenedor que escalona la entrada de sus hijos `motion.*` con `variants={subir}`. */
export function Cascada({ paso = 0.08, ...props }: HTMLMotionProps<"div"> & { paso?: number }) {
  return <motion.div initial="oculto" whileInView="visible" viewport={VISTA} variants={escalonado(paso)} {...props} />;
}
