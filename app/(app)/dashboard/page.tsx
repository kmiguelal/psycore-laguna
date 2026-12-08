import Link from "next/link";
import { redirect } from "next/navigation";
import {
  addAppointment,
  addConsent,
  addPatient,
  createReport,
  logout,
  saveClinicalNote,
  saveDiagnosis,
  savePayment,
  submitQuestionnaire,
} from "@/lib/actions";
import { requireUser } from "@/lib/supabase";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db } = await requireUser();
  const [{ data: account }, { data: isAdmin }] = await Promise.all([db.rpc("my_account"), db.rpc("is_admin")]);
  if (!account) redirect("/planes");

  const [
    { data: patients },
    { data: appointments },
    { data: notes },
    { data: responses },
    { data: reports },
    { data: diagnoses },
    { data: payments },
    { data: consents },
  ] = await Promise.all([
    db.from("patients").select("id,full_name").order("created_at", { ascending: false }),
    db.from("appointments").select("id,starts_at,status,meeting_url,patient_id,patients(full_name)").order("starts_at"),
    db.from("clinical_notes").select("id,title,body,created_at,patient_id,patients(full_name)").order("created_at", { ascending: false }).limit(20),
    db.from("questionnaire_responses").select("id,name,answers,created_at,patient_id,patients(full_name)").order("created_at", { ascending: false }).limit(20),
    db.from("clinical_reports").select("id,title,findings,created_at,patient_id,patients(full_name)").order("created_at", { ascending: false }).limit(20),
    db.from("diagnoses").select("id,code,description,created_at,patient_id,patients(full_name)").order("created_at", { ascending: false }).limit(20),
    db.from("payments").select("id,amount_mxn,method,status,created_at,patient_id,patients(full_name)").order("created_at", { ascending: false }).limit(20),
    db.from("consents").select("id,document_name,signer_name,signed_at,patient_id,patients(full_name)").order("signed_at", { ascending: false }).limit(20),
  ]);

  const { error } = await searchParams;
  const max = account.limits.max_patients;
  const patientList = patients ?? [];

  return (
    <section className="hero">
      <h1>{account.name}</h1>
      <p>Plan {account.plan_name} · {account.patients} de {max ?? "∞"} pacientes</p>
      {isAdmin && <p><Link href="/admin">Panel SuperAdmin</Link></p>}
      {error && <p className="notice" role="alert">{error === "limit" ? "Llegaste al límite de pacientes de tu plan." : "No se pudo guardar. Revisa los datos."}</p>}

      <div className="grid">
        <article className="card">
          <h2>Pacientes</h2>
          <form action={addPatient} className="row">
            <input name="full_name" placeholder="Nombre del paciente" aria-label="Nombre del paciente" required minLength={2} maxLength={160} />
            <button>Agregar</button>
          </form>
          <ul>{patientList.map((p) => <li key={p.id}>{p.full_name}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Agenda</h2>
          <form action={addAppointment} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="starts_at" type="datetime-local" required />
            <input name="duration_minutes" type="number" min={15} max={480} defaultValue={50} aria-label="Duración en minutos" />
            <input name="meeting_url" type="url" placeholder="Enlace de teleconsulta" />
            <button>Agendar cita</button>
          </form>
          <ul>{(appointments ?? []).map((a: any) => <li key={a.id}>{a.patients?.full_name}: {new Date(a.starts_at).toLocaleString("es-MX")} · {a.status}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Expediente clínico</h2>
          <form action={saveClinicalNote} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="title" placeholder="Título de la nota" required maxLength={160} />
            <textarea name="body" rows={5} placeholder="Nota clínica" required maxLength={10000} />
            <button>Guardar nota</button>
          </form>
          <ul>{(notes ?? []).map((n: any) => <li key={n.id}><strong>{n.title}</strong> · {n.patients?.full_name}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Cuestionarios</h2>
          <form action={submitQuestionnaire} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="name" defaultValue="Registro inicial" required />
            <label>Estado de ánimo (1-10)<input name="answer_mood" type="number" min={1} max={10} required /></label>
            <label>Sueño (horas)<input name="answer_sleep" type="number" min={0} max={24} step={0.5} required /></label>
            <label>Observaciones<textarea name="answer_notes" rows={3} /></label>
            <button>Guardar respuestas</button>
          </form>
          <ul>{(responses ?? []).map((r: any) => <li key={r.id}>{r.name} · {r.patients?.full_name}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Reportes</h2>
          <form action={createReport} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="title" placeholder="Título del reporte" required />
            <textarea name="findings" rows={5} placeholder="Hallazgos y conclusión" required />
            <button>Crear reporte</button>
          </form>
          <ul>{(reports ?? []).map((r: any) => <li key={r.id}>{r.title} · {r.patients?.full_name}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Diagnósticos</h2>
          <form action={saveDiagnosis} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="code" placeholder="Código CIE-10 / CIE-11" required />
            <textarea name="description" rows={3} placeholder="Descripción clínica" required />
            <button>Guardar diagnóstico</button>
          </form>
          <ul>{(diagnoses ?? []).map((d: any) => <li key={d.id}><strong>{d.code}</strong> · {d.patients?.full_name}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Pagos</h2>
          <form action={savePayment} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="amount_mxn" type="number" min={0} step={0.01} placeholder="Monto MXN" required />
            <select name="method" aria-label="Método"><option value="cash">Efectivo</option><option value="transfer">Transferencia</option><option value="card">Tarjeta</option><option value="other">Otro</option></select>
            <select name="status" aria-label="Estado"><option value="pending">Pendiente</option><option value="paid">Pagado</option><option value="refunded">Reembolsado</option></select>
            <button>Registrar pago</button>
          </form>
          <ul>{(payments ?? []).map((p: any) => <li key={p.id}>${p.amount_mxn} MXN · {p.status} · {p.patients?.full_name}</li>)}</ul>
        </article>

        <article className="card">
          <h2>Consentimientos firmados</h2>
          <form action={addConsent} className="stack">
            <select name="patient_id" required aria-label="Paciente"><option value="">Paciente</option>{patientList.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
            <input name="document_name" defaultValue="Consentimiento informado" required />
            <input name="signer_name" placeholder="Nombre de quien firma" required />
            <input name="signature" placeholder="Escriba su nombre como firma" required />
            <button>Registrar firma</button>
          </form>
          <ul>{(consents ?? []).map((c: any) => <li key={c.id}>{c.document_name} · {c.signer_name} · {c.patients?.full_name}</li>)}</ul>
        </article>
      </div>

      <form action={logout}><button className="btn alt">Cerrar sesión</button></form>
    </section>
  );
}
