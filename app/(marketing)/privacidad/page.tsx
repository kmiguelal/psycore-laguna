import type { Metadata } from "next";
export const metadata: Metadata = { title: "Aviso de privacidad" };

export default function Page() {
  return (
    <section className="hero">
      <h1>Aviso de privacidad</h1>
      <p className="notice">BORRADOR. Debe completarlo y revisarlo un abogado antes de publicar el sitio: identidad y
        domicilio del responsable, finalidades, transferencias, derechos ARCO y datos sensibles de salud.</p>
    </section>
  );
}
