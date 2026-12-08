import Link from "next/link";
import { sendLead } from "@/lib/actions";

export default function LeadForm({ source, ok, error }: { source: "contact" | "demo"; ok?: string; error?: string }) {
  if (ok) return <p className="notice" role="status">Gracias. Recibimos tus datos y te escribiremos pronto.</p>;
  return (
    <form action={sendLead} className="stack">
      {error && <p className="notice" role="alert">No pudimos enviar el formulario. Revisa los datos e inténtalo más tarde.</p>}
      <input type="hidden" name="source" value={source} />
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label>Nombre<input name="name" required minLength={2} maxLength={120} /></label>
      <label>Correo<input name="email" type="email" required maxLength={200} /></label>
      <label>Teléfono<input name="phone" type="tel" maxLength={30} /></label>
      <label>Mensaje<textarea name="message" rows={4} maxLength={2000} /></label>
      <label><input type="checkbox" name="consent" required /> Acepto el <Link href="/privacidad">aviso de privacidad</Link>.</label>
      <p>No incluyas información de pacientes.</p>
      <button>Enviar</button>
    </form>
  );
}
