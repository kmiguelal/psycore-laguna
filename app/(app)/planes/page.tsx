import { redirect } from "next/navigation";
import Link from "next/link";
import { activatePlan } from "@/lib/actions";
import { requireUser } from "@/lib/supabase";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db } = await requireUser();
  if ((await db.rpc("my_account")).data) redirect("/dashboard");
  const { data: plans, error: plansError } = await db.from("plans")
    .select("id,name,price_mxn,trial_days,subscription_features(key,limit_value)")
    .eq("is_active", true)
    .order("sort");
  const { error } = await searchParams;
  const availablePlans = (plans ?? []).filter((plan) => Number(plan.price_mxn) === 0 || plan.trial_days > 0);
  const errors: Record<string, string> = {
    email: "Confirma tu correo desde el enlace que enviamos antes de activar el plan. Si no lo encuentras, revisa spam.",
    plan: "El plan elegido ya no está disponible. Selecciona una de las opciones vigentes.",
    existing: "Esta cuenta ya tiene un consultorio asociado. Cierra sesión y vuelve a entrar para actualizar tu cuenta.",
    session: "Tu sesión expiró. Inicia sesión de nuevo e intenta activar el plan.",
    server: "Supabase rechazó la activación. Comprueba los datos e inténtalo otra vez; si continúa, contacta soporte.",
    choose: "Selecciona un plan para continuar.",
    org: "Escribe un nombre de consultorio de al menos 2 caracteres.",
  };
  return (
    <section className="hero narrow">
      <p className="tag">Un último paso</p>
      <h1>Elige cómo empezar</h1>
      <p>Selecciona una opción para crear tu consultorio. Puedes comenzar gratis; no necesitas tarjeta.</p>
      {error && <p className="notice" role="alert">{errors[error] ?? "No pudimos activar el plan. Inténtalo otra vez."}</p>}
      {plansError || availablePlans.length === 0 ? (
        <div className="card" role="status">
          <h2>No pudimos cargar los planes</h2>
          <p>La lista no está disponible en este momento. No se creó ningún cobro ni consultorio.</p>
          <p><Link className="btn alt" href="/planes">Intentar de nuevo</Link></p>
          <p>Si vuelve a ocurrir, <Link href="/contacto">contacta a soporte</Link>.</p>
        </div>
      ) : (
        <form action={activatePlan} className="stack">
          <fieldset className="stack plan-list">
            <legend>Planes disponibles</legend>
            {availablePlans.map((plan) => {
              const patientLimit = plan.subscription_features.find((feature) => feature.key === "max_patients")?.limit_value;
              const isFree = Number(plan.price_mxn) === 0;
              const monthlyPrice = `$${Number(plan.price_mxn).toLocaleString("es-MX")} MXN al mes`;
              return (
                <label className="card plan-option" key={plan.id}>
                  <input type="radio" name="plan" value={plan.id} required />
                  <span className="plan-copy">
                    <strong>{plan.name}</strong>
                    <span>{isFree ? "Gratis" : `Precio publicado: ${monthlyPrice}`}</span>
                    <span>{plan.trial_days > 0
                      ? `${plan.trial_days} días de prueba, sin tarjeta. Al terminar pasarás al plan Gratis; no hay cobro automático.`
                      : "Sin costo y sin tarjeta"}</span>
                    {patientLimit !== undefined && <span>{patientLimit == null ? "Pacientes ilimitados" : `Hasta ${patientLimit} pacientes`}</span>}
                  </span>
                </label>
              );
            })}
          </fieldset>
          <label>Nombre del consultorio
            <input name="org" autoComplete="organization" required minLength={2} maxLength={120} />
          </label>
          <p>Podrás administrar pacientes desde el panel después de activar.</p>
          <button>Crear consultorio con el plan seleccionado</button>
        </form>
      )}
    </section>
  );
}
