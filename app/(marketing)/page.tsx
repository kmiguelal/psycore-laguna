import type { Metadata } from "next";
import Link from "next/link";
import { configured, publicDb } from "@/lib/supabase";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/" } };

// available: cambiar a true cuando el módulo exista
const benefits = [
  ["Gestión de pacientes", true], ["Agenda de citas", false], ["Expedientes clínicos", false],
  ["Cuestionarios psicológicos", false], ["Reportes", false], ["Diagnósticos", false],
  ["Telepsicología", false], ["Pagos en línea", false], ["Firma electrónica", false], ["App instalable (PWA)", false],
] as const;
const steps = ["Regístrate", "Configura tu consultorio", "Crea tus pacientes", "Aplica cuestionarios", "Genera reportes"];
const compare = [
  ["Acceso separado por consultorio", "Sí", "Depende del archivo", "Depende de los permisos", "Con llave"],
  ["Registro de pacientes", "Formulario", "Manual", "Manual", "En papel"],
  ["Búsqueda y respaldo", "En la base de datos", "Manual", "En la nube", "Difícil"],
];

async function content() {
  if (!configured()) return { faqs: [], testimonials: [], posts: [], plans: [] };
  const db = publicDb();
  const [f, t, p, pl] = await Promise.all([
    db.from("faqs").select("id,question,answer").eq("published", true).order("sort"),
    db.from("testimonials").select("id,author,role,quote").eq("published", true).limit(6),
    db.from("posts").select("slug,title,excerpt").eq("published", true).order("created_at", { ascending: false }).limit(3),
    db.from("plans").select("id,name,price_mxn,trial_days,subscription_features(key,limit_value)").eq("is_active", true).order("sort"),
  ]);
  return { faqs: f.data ?? [], testimonials: t.data ?? [], posts: p.data ?? [], plans: pl.data ?? [] };
}

export default async function Home() {
  const { faqs, testimonials, posts, plans } = await content();
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "SoftwareApplication", name: SITE.name, url: SITE.url,
      description: SITE.description, applicationCategory: "BusinessApplication", operatingSystem: "Web" },
    ...(faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((q) => ({
      "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })) }] : []),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="hero">
        <h1>Tu consultorio en orden, tu atención en tus pacientes</h1>
        <p>{SITE.description}</p>
        <Link className="btn" href="/registro">Comenzar gratis</Link>{" "}
        <Link className="btn alt" href="/demo">Solicitar demo</Link>
      </section>
      <section><h2>Beneficios y módulos</h2><div className="grid">
        {benefits.map(([name, available]) => (
          <div className="card" key={name}><h3>{name}</h3>{!available && <span className="tag">Próximamente</span>}</div>
        ))}
      </div></section>
      <section><h2>Cómo funciona</h2><ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <p>Los cuestionarios y reportes estarán disponibles próximamente.</p></section>
      <section><h2>Comparativo</h2><div className="scroll"><table>
        <thead><tr>{["", "PsyCore", "Excel", "Google Sheets", "Expedientes físicos"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{compare.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
      </table></div></section>
      {plans.length > 0 && <section><h2>Planes</h2><div className="grid">
        {plans.map((p) => {
          const max = p.subscription_features.find((f) => f.key === "max_patients")?.limit_value;
          return (
            <div className="card" key={p.id}><h3>{p.name}</h3>
              <p>{p.price_mxn ? `$${p.price_mxn} MXN al mes` : "Sin costo"}</p>
              <p>{max == null ? "Pacientes ilimitados" : `Hasta ${max} pacientes`}</p>
              {p.trial_days > 0 && <p>{p.trial_days} días de prueba</p>}
              <Link className="btn" href="/registro">Comenzar</Link></div>
          );
        })}
      </div></section>}
      {testimonials.length > 0 && <section><h2>Testimonios</h2><div className="grid">
        {testimonials.map((t) => <blockquote className="card" key={t.id}><p>{t.quote}</p><footer>{t.author}{t.role && `, ${t.role}`}</footer></blockquote>)}
      </div></section>}
      {faqs.length > 0 && <section><h2>Preguntas frecuentes</h2>
        {faqs.map((q) => <details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</section>}
      {posts.length > 0 && <section><h2>Blog</h2><div className="grid">
        {posts.map((p) => <article className="card" key={p.slug}><h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p></article>)}
      </div></section>}
    </>
  );
}
