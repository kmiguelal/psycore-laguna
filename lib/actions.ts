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
  const { error } = await db.auth.signInWithPassword({
    email: text(form, "email"), password: String(form.get("password") ?? ""),
  });
  redirect(error ? "/login?error=1" : "/dashboard");
}

export async function logout() {
  const db = await userDb();
  await db.auth.signOut();
  redirect("/");
}

export async function activatePlan(form: FormData) {
  const { db } = await requireUser();
  const { error } = await db.rpc("activate_plan", { p_plan: text(form, "plan"), p_org_name: text(form, "org") });
  redirect(error ? "/planes?error=1" : "/dashboard");
}

export async function addPatient(form: FormData) {
  const { db } = await requireUser();
  const { data: account } = await db.rpc("my_account");
  if (!account) redirect("/planes");
  const { error } = await db.from("patients").insert({ organization_id: account.id, full_name: text(form, "full_name") });
  if (error) redirect(`/dashboard?error=${error.message.includes("PATIENT_LIMIT") ? "limit" : "1"}`);
  redirect("/dashboard");
}
