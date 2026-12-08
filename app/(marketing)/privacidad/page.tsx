import type { Metadata } from "next";
export const metadata: Metadata = { title: "Aviso de privacidad" };

export default function Page() {
  return (
    <section className="hero">
      <h1>Aviso de privacidad</h1>
      <p>PsyCore Laguna trata los datos personales y de salud únicamente para prestar el servicio solicitado,
        gestionar la cuenta del consultorio y cumplir obligaciones aplicables.</p>
      <p>Los datos pueden ser considerados sensibles. El responsable debe revisar y completar el aviso con
        su identidad, domicilio, finalidades secundarias, transferencias, procedimiento ARCO y medidas de conservación.</p>
    </section>
  );
}
