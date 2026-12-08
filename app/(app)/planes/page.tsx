import { redirect } from "next/navigation";
import { activatePlan } from "@/lib/actions";
import { requireUser } from "@/lib/supabase";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db } = await requireUser();
  if ((await db.rpc("my_account")).data) redirect("/dashboard");
  const { data: plans } = await db.from("plans").select("*").eq("is_active", true).order("sort");
  const { error } = await searchParams;
  const errors: Record<string, string> = {
    email: "Confirma tu correo desde el enlace que enviamos antes de activar el plan. Si no lo encuentras, revisa spam.",
    plan: "Ese plan ya no está disponible. Actualiza la página y elige uno activo.",
    existing: "Esta cuenta ya tiene un consultorio asociado. Cierra sesión y vuelve a entrar para actualizar tu cuenta.",
    session: "Tu sesión expiró. Inicia sesión de nuevo e intenta activar el plan.",
    server: "Supabase rechazó la activación. Comprueba los datos e inténtalo otra vez; si continúa, contacta soporte.",
  };
  return (
    <section className="hero narrow"><h1>Elige tu plan</h1>
      {error && <p className="notice" role="alert">{errors[error] ?? "No pudimos activar el plan. Inténtalo otra vez."}</p>}
      <form action={activatePlan} className="stack">
        <label>Nombre de tu consultorio<input name="org" required minLength={2} maxLength={120} /></label>
        {plans?.filter((p) => p.price_mxn === 0 || p.trial_days > 0).map((p) => (
          <label className="card" key={p.id}>
            <input type="radio" name="plan" value={p.id} required style={{ width: "auto" }} /> <strong>{p.name}</strong>
            {p.trial_days > 0 ? ` · prueba de ${p.trial_days} días, sin tarjeta` : " · sin costo"}
          </label>
        ))}
        <button>Activar</button>
      </form>
    </section>
  );
}
