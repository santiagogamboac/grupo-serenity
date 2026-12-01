/**
 * Agrega (o reemplaza) el mensaje prellenado de una URL de WhatsApp configurada en el panel.
 * Soporta `https://wa.me/<num>`, `https://wa.me/<num>?text=...` y `https://api.whatsapp.com/send?phone=...`.
 * Si la URL no se puede interpretar o el mensaje está vacío, la devuelve intacta.
 */
export function enlaceWhatsapp(urlBase: string, mensaje: string): string {
  const texto = mensaje.trim();
  if (!texto) return urlBase;

  let url: URL;
  try {
    url = new URL(urlBase);
  } catch {
    return urlBase;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return urlBase;

  const consulta: string[] = [];
  url.searchParams.forEach((valor, clave) => {
    if (clave !== "text") consulta.push(`${encodeURIComponent(clave)}=${encodeURIComponent(valor)}`);
  });
  consulta.push(`text=${encodeURIComponent(texto)}`);
  url.search = `?${consulta.join("&")}`;
  return url.toString();
}
