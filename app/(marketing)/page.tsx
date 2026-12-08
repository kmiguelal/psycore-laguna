import type { Metadata } from "next";
import Link from "next/link";
import { configured, publicDb } from "@/lib/supabase";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: "Organiza pacientes, agenda y expedientes clínicos en un solo lugar. Comienza gratis con PsyCore Laguna.",
};

const moduleGroups = [
  {
    eyebrow: "01 · ORDEN COTIDIANO",
    title: "Menos pendientes entre sesiones",
    description: "Ten a la mano la información práctica de tu consultorio y organiza tu semana sin depender de archivos dispersos.",
    items: [
      ["Pacientes", "Un registro claro para cada persona que atiendes."],
      ["Agenda", "Citas organizadas con opción de añadir enlace de videollamada."],
    ],
  },
  {
    eyebrow: "02 · CONTINUIDAD CLÍNICA",
    title: "Cada sesión en su contexto",
    description: "Mantén juntas tus notas y herramientas de seguimiento para retomar el proceso con mayor claridad.",
    items: [
      ["Expediente y notas", "Registra el seguimiento clínico en el expediente."],
      ["Cuestionarios y reportes", "Guarda respuestas y hallazgos por paciente."],
      ["Diagnósticos", "Documenta códigos y notas clínicas asociadas."],
    ],
  },
  {
    eyebrow: "03 · OPERACIÓN DEL CONSULTORIO",
    title: "Una gestión más sencilla",
    description: "Centraliza tareas administrativas para dedicar menos atención a coordinar herramientas separadas.",
    items: [
      ["Teleconsulta", "Asocia un enlace de reunión a cada cita."],
      ["Pagos", "Lleva un registro manual de pagos y su estado."],
      ["Consentimientos y PWA", "Registra consentimientos y accede desde una app instalable."],
    ],
  },
] as const;

const steps = [
  ["Crea tu cuenta", "Regístrate y confirma tu correo."],
  ["Configura tu consultorio", "Elige un plan y agrega la información inicial."],
  ["Organiza tu práctica", "Registra pacientes, citas y notas desde el panel."],
] as const;

const comparison = [
  ["Acceso a la información", "Separación por consultorio y acceso sujeto a sesión.", "Depende de dónde guardas y compartes el archivo.", "Depende de los permisos de cada hoja y cuenta.", "Depende del control físico del expediente."],
  ["Orden clínico", "Pacientes, citas y seguimiento en módulos relacionados.", "Hay que diseñar y mantener cada plantilla.", "Hay que organizar pestañas, permisos y formatos.", "La organización y búsqueda son manuales."],
  ["Acceso entre dispositivos", "Acceso web; instalable como PWA en navegadores compatibles.", "Depende del archivo y de la sincronización configurada.", "Requiere conexión y acceso a la cuenta.", "Requiere tener el expediente físicamente disponible."],
  ["Respaldo y recuperación", "Datos centralizados; respaldo y retención dependen de la configuración del proyecto Supabase.", "Depende de las copias que realices.", "Depende del plan y las opciones de la cuenta.", "Requiere copias físicas; puede dañarse o extraviarse."],
] as const;

async function content() {
  if (!configured()) return { faqs: [], testimonials: [], posts: [], plans: [], plansError: false };
  const db = publicDb();
  const [f, t, p, pl] = await Promise.all([
    db.from("faqs").select("id,question,answer").eq("published", true).order("sort"),
    db.from("testimonials").select("id,author,role,quote").eq("published", true).limit(6),
    db.from("posts").select("slug,title,excerpt").eq("published", true).order("created_at", { ascending: false }).limit(3),
    db.from("plans").select("id,name,price_mxn,trial_days,subscription_features(key,limit_value)").eq("is_active", true).order("sort"),
  ]);
  return {
    faqs: f.data ?? [],
    testimonials: t.data ?? [],
    posts: p.data ?? [],
    plans: pl.data ?? [],
    plansError: Boolean(pl.error),
  };
}

export default async function Home() {
  const { faqs, testimonials, posts, plans, plansError } = await content();
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "SoftwareApplication", name: SITE.name, url: SITE.url,
      description: SITE.description, applicationCategory: "BusinessApplication", operatingSystem: "Web" },
    ...(faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((q) => ({
      "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })) }] : []),
  ];
  const availablePlans = plans.filter((plan) => Number(plan.price_mxn) === 0 || plan.trial_days > 0);
  const freePlan = availablePlans.find((plan) => Number(plan.price_mxn) === 0);
  const freePatientLimit = freePlan?.subscription_features.find((feature) => feature.key === "max_patients")?.limit_value;
  const freePlanTrust = !freePlan
    ? "Consulta los planes disponibles"
    : freePatientLimit === undefined
      ? "Plan Gratis disponible"
      : freePatientLimit === null
        ? "Plan Gratis con pacientes ilimitados"
        : `Plan Gratis hasta ${freePatientLimit} pacientes`;

  return (
    <div className="home-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">Gestión de consultorio psicológico</p>
          <h1>Más presencia en sesión. Menos carga administrativa.</h1>
          <p className="hero-lede">Pacientes, agenda y seguimiento clínico en un espacio pensado para ayudarte a organizar tu práctica con mayor calma.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/registro">Crear cuenta gratis</Link>
            <Link className="btn btn-secondary" href="/demo">Solicitar una demo</Link>
          </div>
          <p className="trust-note"><span aria-hidden="true">✓</span> {freePlanTrust} <span className="trust-divider">·</span> Sin tarjeta para comenzar</p>
        </div>
        <aside className="hero-visual" aria-label="Vista ilustrativa de PsyCore Laguna, sin datos reales">
          <div className="visual-orbit visual-orbit-one" />
          <div className="visual-orbit visual-orbit-two" />
          <div className="product-preview">
            <div className="preview-topbar"><span className="preview-dot" /><span className="preview-dot" /><span className="preview-dot" /><span className="preview-label">VISTA ILUSTRATIVA · SIN DATOS REALES</span></div>
            <div className="preview-content">
              <p className="preview-kicker">TU ESPACIO DE TRABAJO</p>
              <h2>Una práctica, en orden.</h2>
              <div className="preview-nav"><span>Resumen</span><span>Pacientes</span><span>Agenda</span></div>
              <div className="preview-feature">
                <span className="preview-icon" aria-hidden="true">✳</span>
                <span><strong>Seguimiento clínico</strong><small>Notas y citas en su contexto</small></span>
                <span className="preview-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="preview-feature preview-feature-light">
                <span className="preview-icon preview-icon-light" aria-hidden="true">◷</span>
                <span><strong>Agenda del consultorio</strong><small>Una vista clara de tus citas</small></span>
                <span className="preview-arrow" aria-hidden="true">↗</span>
              </div>
              <p className="preview-caption">Organización para tu práctica cotidiana.</p>
            </div>
          </div>
          <span className="hero-seal">Diseñado para<br />la práctica clínica</span>
        </aside>
      </section>

      <section className="section-block module-section" id="solucion">
        <div className="section-heading">
          <p className="eyebrow">Un consultorio más ordenado</p>
          <h2>Menos fricción antes y después de cada sesión</h2>
          <p>Herramientas conectadas por el flujo de tu práctica, no una lista interminable de funciones.</p>
        </div>
        <div className="module-groups">
          {moduleGroups.map((group) => (
            <article className="module-group" key={group.eyebrow}>
              <p className="eyebrow">{group.eyebrow}</p>
              <h3>{group.title}</h3>
              <p className="module-description">{group.description}</p>
              <ul className="module-list">
                {group.items.map(([name, description]) => (
                  <li key={name}><span className="module-check" aria-hidden="true">✓</span><span><strong>{name}</strong><small>{description}</small></span></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="como-funciona">
        <div className="section-heading">
          <p className="eyebrow">Un comienzo sencillo</p>
          <h2>De la cuenta a tu consultorio, paso a paso</h2>
        </div>
        <ol className="step-list">
          {steps.map(([title, description], index) => (
            <li className="step-item" key={title}>
              <span className="step-number">0{index + 1}</span>
              <span><strong>{title}</strong><small>{description}</small></span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section-block comparison-section" id="privacidad">
        <div className="section-heading">
          <p className="eyebrow">Privacidad y orden importan</p>
          <h2>La información clínica merece más que una carpeta compartida</h2>
          <p>Compara cómo se organiza el trabajo. El control de acceso y el respaldo también dependen de cómo se configure cada servicio.</p>
        </div>
        <p className="comparison-scroll-hint">En móvil, desliza la tabla para comparar todas las opciones.</p>
        <div className="comparison-wrap" role="region" aria-label="Comparativo de herramientas de organización" tabIndex={0}>
          <table className="comparison-table">
            <caption className="sr-only">Comparativo de acceso, organización, disponibilidad y respaldo</caption>
            <thead><tr>{["", "PsyCore Laguna", "Excel", "Google Sheets", "Expediente físico"].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
            <tbody>{comparison.map((row) => <tr key={row[0]}>{row.map((cell, index) => index === 0
              ? <th scope="row" key={cell}>{cell}</th>
              : <td className={index === 1 ? "comparison-highlight" : ""} key={index}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="privacy-caveat"><strong>Importante:</strong> PsyCore separa los datos por organización y limita el acceso mediante sesión y permisos. Esto no sustituye tu aviso de privacidad ni constituye una certificación normativa. Configura y verifica la política de respaldo de tu proyecto antes de guardar información sensible.</p>
      </section>

      <section className="pricing-section" id="planes">
        <div className="section-heading">
          <p className="eyebrow">Empieza a tu ritmo</p>
          <h2>Un plan claro para cada etapa de tu consulta</h2>
          <p>Comienza gratis y conoce el producto antes de decidir si necesitas más capacidad.</p>
        </div>
        {availablePlans.length > 0 ? (
          <div className="pricing-grid">
            {availablePlans.map((plan) => {
              const patientFeature = plan.subscription_features.find((feature) => feature.key === "max_patients");
              const patientLimit = patientFeature?.limit_value;
              const isFree = Number(plan.price_mxn) === 0;
              return (
                <article className={`pricing-card${isFree ? "" : " pricing-card-featured"}`} key={plan.id}>
                  {!isFree && <span className="pricing-ribbon">{plan.trial_days > 0 ? `${plan.trial_days} días de prueba` : "Para crecer"}</span>}
                  <p className="pricing-name">{plan.name}</p>
                  <p className="pricing-amount">{isFree ? "$0" : `$${Number(plan.price_mxn).toLocaleString("es-MX")}`}<span> MXN{isFree ? "" : " / mes"}</span></p>
                  <p className="pricing-summary">{isFree ? "Lo esencial para organizar tu consultorio." : "Más capacidad para acompañar una práctica en crecimiento."}</p>
                  <ul className="pricing-includes">
                    <li><span aria-hidden="true">✓</span>{!patientFeature ? "Límites según configuración" : patientLimit == null ? "Pacientes ilimitados" : `Hasta ${patientLimit} pacientes`}</li>
                    <li><span aria-hidden="true">✓</span>Acceso a los módulos incluidos</li>
                    {plan.trial_days > 0 && <li><span aria-hidden="true">✓</span>Prueba de {plan.trial_days} días</li>}
                  </ul>
                  <Link className={`btn ${isFree ? "btn-secondary" : "btn-primary"} pricing-cta`} href="/registro">
                    {isFree ? "Empezar gratis" : `Probar ${plan.name}`}
                  </Link>
                  <p className="pricing-footnote">{plan.trial_days > 0
                    ? "Sin tarjeta ni cobro automático. Al terminar la prueba, tu cuenta pasa al plan Gratis."
                    : "Sin tarjeta. Puedes comenzar de inmediato."}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="pricing-unavailable" role="status">
            <p>{plansError ? "No pudimos cargar los planes ahora." : "Los planes se mostrarán al conectar tu cuenta."} Puedes iniciar el registro y consultar tus opciones antes de activar.</p>
            <Link className="btn btn-primary" href="/registro">Crear cuenta</Link>
          </div>
        )}
      </section>

      {testimonials.length > 0 && <section className="section-block"><div className="section-heading"><p className="eyebrow">Experiencias reales</p><h2>Lo que comparten profesionales que usan PsyCore</h2></div><div className="testimonial-grid">
        {testimonials.map((t) => <blockquote className="testimonial-card" key={t.id}><p>“{t.quote}”</p><footer>{t.author}{t.role && ` · ${t.role}`}</footer></blockquote>)}
      </div></section>}
      {faqs.length > 0 && <section className="section-block faq-section"><div className="section-heading"><p className="eyebrow">Dudas frecuentes</p><h2>Antes de empezar</h2></div>
        {faqs.map((q) => <details className="faq-item" key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</section>}
      {posts.length > 0 && <section className="section-block"><div className="section-heading"><p className="eyebrow">Ideas para tu práctica</p><h2>Lecturas recientes</h2></div><div className="article-grid">
        {posts.map((p) => <article className="article-card" key={p.slug}><h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p></article>)}
      </div></section>}
    </div>
  );
}
