import { addFaq, addTestimonial, saveFlag, saveLead, saveLimit, savePost, setPublished } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/supabase";

const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "DEMO_SCHEDULED", "CONVERTED", "LOST"];

export default async function Admin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { db } = await requireAdmin();
  const { ok, error } = await searchParams;
  const [limits, flags, plans, orgs, leads, faqs, testimonials, posts] = (await Promise.all([
    db.from("subscription_features").select("*").order("plan_id").order("key"),
    db.from("feature_flags").select("*").order("key"),
    db.from("plans").select("id,name").order("sort"),
    db.from("organizations").select("id,name").order("name"),
    db.from("leads").select("*").order("created_at", { ascending: false }).limit(100),
    db.from("faqs").select("id,question,published"),
    db.from("testimonials").select("id,author,published"),
    db.from("posts").select("id,title,published"),
  ])).map((r) => (r.data ?? []) as any[]);
  const scope = (f: any) => f.organization_id ? `Organización: ${orgs.find((o) => o.id === f.organization_id)?.name}`
    : f.plan_id ? `Plan: ${f.plan_id}` : "Global";

  return (
    <section className="hero"><h1>SuperAdmin</h1>
      {ok && <p className="notice" role="status">Guardado.</p>}
      {error && <p className="notice" role="alert">No se pudo guardar.</p>}

      <h2>Límites por plan</h2><p>Vacío significa ilimitado.</p>
      {limits.map((l) => (
        <form action={saveLimit} className="row" key={l.plan_id + l.key}>
          <input type="hidden" name="plan_id" value={l.plan_id} /><input type="hidden" name="key" value={l.key} />
          <span>{l.plan_id} · {l.key}</span>
          <input name="limit_value" type="number" min={0} defaultValue={l.limit_value ?? ""} aria-label={`${l.plan_id} ${l.key}`} />
          <button>Guardar</button>
        </form>
      ))}

      <h2>Feature flags</h2>
      <ul>{flags.map((f) => <li key={f.id}>{f.key} · {scope(f)} · {f.enabled ? "activo" : "inactivo"}</li>)}</ul>
      <form action={saveFlag} className="row">
        <select name="key" aria-label="Función">{[...new Set(flags.map((f) => f.key))].map((k) => <option key={k}>{k}</option>)}</select>
        <select name="plan_id" aria-label="Plan"><option value="">Sin plan</option>{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select name="organization_id" aria-label="Organización"><option value="">Sin organización</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
        <select name="enabled" aria-label="Estado"><option value="true">Activar</option><option value="false">Desactivar</option></select>
        <button>Aplicar</button>
      </form>
      <p>Elige plan u organización, no ambos. Sin ninguno, aplica a todos.</p>

      <h2>Leads (últimos 100)</h2>
      {leads.map((l) => (
        <div className="card" key={l.id}>
          <strong>{l.name}</strong> · {l.email} · {l.phone} · {l.source} · {l.created_at.slice(0, 10)}
          <p>{l.message}</p>
          <form action={saveLead} className="row">
            <input type="hidden" name="id" value={l.id} />
            <select name="status" defaultValue={l.status} aria-label="Estado">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <input name="notes" defaultValue={l.notes ?? ""} placeholder="Notas" />
            <button>Guardar</button>
          </form>
        </div>
      ))}

      <h2>Contenido</h2>
      {([["faqs", faqs, "question"], ["testimonials", testimonials, "author"], ["posts", posts, "title"]] as const).map(([table, rows, label]) =>
        rows.map((r) => (
          <form action={setPublished} className="row" key={r.id}>
            <input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="published" value={String(!r.published)} />
            <span>{r[label]}</span><button className="btn alt">{r.published ? "Ocultar" : "Publicar"}</button>
          </form>
        )))}
      <div className="grid">
        <form action={addFaq} className="stack card"><h3>Nueva pregunta</h3>
          <input name="question" placeholder="Pregunta" required /><textarea name="answer" placeholder="Respuesta" required />
          <button>Publicar</button></form>
        <form action={addTestimonial} className="stack card"><h3>Nuevo testimonio</h3>
          <input name="author" placeholder="Autor" required /><input name="role" placeholder="Cargo" />
          <textarea name="quote" placeholder="Testimonio real y autorizado" required /><button>Publicar</button></form>
        <form action={savePost} className="stack card"><h3>Artículo (mismo slug = editar)</h3>
          <input name="slug" placeholder="mi-articulo" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
          <input name="title" placeholder="Título" required /><input name="excerpt" placeholder="Resumen" required />
          <textarea name="body" rows={8} placeholder="Texto" required />
          <label><input type="checkbox" name="published" /> Publicado</label><button>Guardar</button></form>
      </div>
    </section>
  );
}
