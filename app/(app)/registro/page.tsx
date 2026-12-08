import Link from "next/link";
import { register } from "@/lib/actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { ok, error } = await searchParams;
  if (ok) return <section className="hero narrow"><h1>Revisa tu correo</h1><p>Abre el enlace de verificación para elegir tu plan.</p></section>;
  return (
    <section className="hero narrow"><h1>Crea tu cuenta</h1>
      {error && <p className="notice" role="alert">{error === "password" ? "La contraseña necesita al menos 10 caracteres." : error === "setup" ? "Faltan configurar las credenciales de Supabase en .env.local." : "No fue posible registrarte. Inténtalo de nuevo."}</p>}
      <form action={register} className="stack">
        <label>Correo<input name="email" type="email" required /></label>
        <label>Contraseña<input name="password" type="password" required minLength={10} autoComplete="new-password" /></label>
        <button>Registrarme</button>
      </form>
      <p>¿Ya tienes cuenta? <Link href="/login">Entrar</Link></p>
    </section>
  );
}
