import Link from "next/link";
import { login } from "@/lib/actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <section className="hero narrow"><h1>Entrar</h1>
      {error && <p className="notice" role="alert">{error === "confirm" ? "El enlace no es válido o expiró." : error === "setup" ? "Faltan configurar las credenciales de Supabase en .env.local." : "Correo o contraseña incorrectos, o correo sin verificar."}</p>}
      <form action={login} className="stack">
        <label>Correo<input name="email" type="email" required /></label>
        <label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
        <button>Entrar</button>
      </form>
      <p><Link href="/registro">Crear cuenta</Link></p>
    </section>
  );
}
