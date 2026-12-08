import { redirect } from "next/navigation";
import { activatePlan } from "@/lib/actions";
import { requireUser } from "@/lib/supabase";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db } = await requireUser();
  if ((await db.rpc("my_account")).data) redirect("/dashboard");
  const { data: plans } = await db.from("plans").select("*").eq("is_active", true).order("sort");
  const { error } = await searchParams;
  return (
    <section className="hero narrow"><h1>Elige tu plan</h1>
      {error && <p className="notice" role="alert">No pudimos activar el plan.</p>}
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
