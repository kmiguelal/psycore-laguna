import Link from "next/link";
import { login } from "@/lib/actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; email?: string }> }) {
  const { error, email } = await searchParams;
  const messages: Record<string, string> = {
    confirm: "Tu correo todavía no está confirmado. Abre el enlace de verificación enviado a tu correo.",
    credentials: "El correo o la contraseña son incorrectos.",
    setup: "Faltan configurar las credenciales de Supabase.",
    rate: "Demasiados intentos. Espera unos minutos antes de volver a entrar.",
  };
  return (
    <section className="hero narrow"><h1>Entrar</h1>
      {error && <p className="notice" role="alert">{messages[error] ?? "No fue posible iniciar sesión. Inténtalo de nuevo."}</p>}
      <form action={login} className="stack">
        <label>Correo<input name="email" type="email" required defaultValue={email} /></label>
        <label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
        <button>Entrar</button>
      </form>
      <p><Link href="/registro">Crear cuenta</Link></p>
    </section>
  );
}
