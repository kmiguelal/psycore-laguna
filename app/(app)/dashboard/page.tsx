import Link from "next/link";
import { redirect } from "next/navigation";
import { addPatient, logout } from "@/lib/actions";
import { requireUser } from "@/lib/supabase";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db } = await requireUser();
  const [{ data: account }, { data: isAdmin }] = await Promise.all([db.rpc("my_account"), db.rpc("is_admin")]);
  if (!account) redirect("/planes");
  const { data: patients } = await db.from("patients").select("id,full_name").order("created_at", { ascending: false });
  const { error } = await searchParams;
  const max = account.limits.max_patients;
  return (
    <section className="hero"><h1>{account.name}</h1>
      <p>Plan {account.plan_name} · {account.patients} de {max ?? "∞"} pacientes</p>
      {isAdmin && <p><Link href="/admin">Panel SuperAdmin</Link></p>}
      {error && <p className="notice" role="alert">{error === "limit" ? "Llegaste al límite de pacientes de tu plan." : "No se pudo guardar."}</p>}
      <form action={addPatient} className="row">
        <input name="full_name" placeholder="Nombre del paciente" aria-label="Nombre del paciente" required minLength={2} maxLength={160} />
        <button>Agregar</button>
      </form>
      <ul>{patients?.map((p) => <li key={p.id}>{p.full_name}</li>)}</ul>
      <form action={logout}><button className="btn alt">Cerrar sesión</button></form>
    </section>
  );
}
