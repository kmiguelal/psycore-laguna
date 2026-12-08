"use server";
import { redirect } from "next/navigation";
import { configured, publicDb, requireUser, userDb } from "./supabase";
import { SITE } from "./site";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function sendLead(form: FormData) {
  const source = text(form, "source") === "demo" ? "demo" : "contact";
  const back = source === "demo" ? "/demo" : "/contacto";
  if (text(form, "website")) redirect(`${back}?ok=1`); // honeypot
  if (!configured()) redirect(`${back}?error=1`);
  const { error } = await publicDb().rpc("submit_lead", {
    p_name: text(form, "name"), p_email: text(form, "email"), p_phone: text(form, "phone"),
    p_source: source, p_message: text(form, "message"), p_consent: form.get("consent") === "on",
  });
  redirect(`${back}?${error ? "error=1" : "ok=1"}`);
}

export async function register(form: FormData) {
  const password = String(form.get("password") ?? "");
  if (password.length < 10) redirect("/registro?error=password");
  if (!configured()) redirect("/registro?error=setup");
  const db = await userDb();
  const { error } = await db.auth.signUp({
    email: text(form, "email"), password,
    options: { emailRedirectTo: `${SITE.url}/auth/confirm` },
  });
  redirect(error ? "/registro?error=1" : "/registro?ok=1");
}

export async function login(form: FormData) {
  if (!configured()) redirect("/login?error=setup");
  const db = await userDb();
  const email = text(form, "email");
  const { error } = await db.auth.signInWithPassword({
    email, password: String(form.get("password") ?? ""),
  });
  if (!error) redirect("/dashboard");
  const code = error.code ?? "";
  if (code === "email_not_confirmed" || error.message.toLowerCase().includes("email not confirmed")) {
    redirect(`/login?error=confirm&email=${encodeURIComponent(email)}`);
  }
  if (code === "invalid_credentials" || error.message.toLowerCase().includes("invalid login")) {
    redirect(`/login?error=credentials&email=${encodeURIComponent(email)}`);
  }
  if (code === "over_request_rate_limit" || error.status === 429) {
    redirect(`/login?error=rate&email=${encodeURIComponent(email)}`);
  }
  redirect(`/login?error=1&email=${encodeURIComponent(email)}`);
}

export async function logout() {
  const db = await userDb();
  await db.auth.signOut();
  redirect("/");
}

export async function activatePlan(form: FormData) {
  const { db } = await requireUser();
  const plan = text(form, "plan");
  const org = text(form, "org");
  if (!plan) redirect("/planes?error=choose");
  if (org.length < 2 || org.length > 120) redirect("/planes?error=org");
  const { error } = await db.rpc("activate_plan", { p_plan: plan, p_org_name: org });
  if (!error) redirect("/dashboard");
  const message = error.message.toUpperCase();
  if (message.includes("EMAIL_NOT_VERIFIED")) redirect("/planes?error=email");
  if (message.includes("PLAN_UNAVAILABLE")) redirect("/planes?error=plan");
  if (error.code === "23505" || message.includes("DUPLICATE KEY")) redirect("/planes?error=existing");
  if (error.code === "PGRST301" || error.code === "PGRST302") {
    redirect("/planes?error=session");
  }
  redirect("/planes?error=server");
}

export async function addPatient(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("patients").insert({ organization_id: account.id, full_name: text(form, "full_name") });
  if (error) redirect(`/dashboard?error=${error.message.includes("PATIENT_LIMIT") ? "limit" : "1"}`);
  redirect("/dashboard");
}

export async function addAppointment(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("appointments").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    starts_at: text(form, "starts_at"),
    duration_minutes: Number(text(form, "duration_minutes") || "50"),
    meeting_url: text(form, "meeting_url") || null,
    status: "scheduled",
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}

export async function saveClinicalNote(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("clinical_notes").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    title: text(form, "title"),
    body: text(form, "body"),
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}

export async function submitQuestionnaire(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const answers = Object.fromEntries([...form.entries()].filter(([k]) => k.startsWith("answer_")).map(([k, v]) => [k, v]));
  const { error } = await db.from("questionnaire_responses").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    name: text(form, "name"),
    answers,
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}

export async function createReport(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("clinical_reports").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    title: text(form, "title"),
    findings: text(form, "findings"),
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}

export async function saveDiagnosis(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("diagnoses").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    code: text(form, "code"),
    description: text(form, "description"),
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}

export async function savePayment(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("payments").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    amount_mxn: Number(text(form, "amount_mxn")),
    method: text(form, "method"),
    status: text(form, "status"),
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}

export async function addConsent(form: FormData) {
  const { db, user } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const name = text(form, "signer_name");
  const signature = text(form, "signature");
  if (name.length < 2 || signature.length < 2) redirect("/dashboard?error=1");
  const { error } = await db.from("consents").insert({
    organization_id: account.id,
    patient_id: text(form, "patient_id"),
    document_name: text(form, "document_name"),
    signer_name: name,
    signature_text: signature,
    signed_by: user.id,
  });
  redirect(error ? "/dashboard?error=1" : "/dashboard");
}
