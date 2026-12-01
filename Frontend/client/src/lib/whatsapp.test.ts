import { describe, expect, it } from "vitest";
import { enlaceWhatsapp } from "./whatsapp";

describe("enlaceWhatsapp", () => {
  it("agrega el mensaje a una URL wa.me sin parámetros", () => {
    expect(enlaceWhatsapp("https://wa.me/573001112233", "Hola, quiero info")).toBe(
      "https://wa.me/573001112233?text=Hola%2C%20quiero%20info"
    );
  });

  it("reemplaza un text existente y conserva otros parámetros", () => {
    const r = new URL(enlaceWhatsapp("https://wa.me/573001112233?text=viejo&utm=x", "nuevo"));
    expect(r.searchParams.getAll("text")).toEqual(["nuevo"]);
    expect(r.searchParams.get("utm")).toBe("x");
  });

  it("funciona con api.whatsapp.com/send", () => {
    const r = new URL(enlaceWhatsapp("https://api.whatsapp.com/send?phone=573001112233", "Hola ñandú & más"));
    expect(r.searchParams.get("phone")).toBe("573001112233");
    expect(r.searchParams.get("text")).toBe("Hola ñandú & más");
  });

  it("devuelve la URL intacta si no es válida o el mensaje está vacío", () => {
    expect(enlaceWhatsapp("no es una url", "Hola")).toBe("no es una url");
    expect(enlaceWhatsapp("javascript:alert(1)", "Hola")).toBe("javascript:alert(1)");
    expect(enlaceWhatsapp("https://wa.me/573001112233", "   ")).toBe("https://wa.me/573001112233");
  });
});
