"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "./supabase";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function done(error: { message: string } | null): never {
  revalidatePath("/", "layout");
  redirect(error ? "/admin?error=1" : "/admin?ok=1");
}

export async function saveLimit(f: FormData) {
  const { db } = await requireAdmin();
  const raw = text(f, "limit_value");
  const { error } = await db.from("subscription_features")
    .update({ limit_value: raw === "" ? null : Number(raw) })
    .eq("plan_id", text(f, "plan_id")).eq("key", text(f, "key"));
  done(error);
}

export async function saveFlag(f: FormData) {
  const { db } = await requireAdmin();
  const key = text(f, "key"), plan_id = text(f, "plan_id") || null, organization_id = text(f, "organization_id") || null;
  const enabled = text(f, "enabled") === "true";
  const { error } = await db.from("feature_flags")
    .upsert({ key, plan_id, organization_id, enabled }, { onConflict: "key,plan_id,organization_id" });
  done(error);
}

export async function saveLead(f: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("leads")
    .update({ status: text(f, "status"), notes: text(f, "notes") || null }).eq("id", text(f, "id"));
  done(error);
}

export async function addFaq(f: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("faqs").insert({ question: text(f, "question"), answer: text(f, "answer"), published: true });
  done(error);
}

export async function addTestimonial(f: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("testimonials")
    .insert({ author: text(f, "author"), role: text(f, "role") || null, quote: text(f, "quote"), published: true });
  done(error);
}

export async function savePost(f: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("posts").upsert({
    slug: text(f, "slug"), title: text(f, "title"), excerpt: text(f, "excerpt"), body: text(f, "body"),
    published: f.get("published") === "on", updated_at: new Date().toISOString(),
  }, { onConflict: "slug" });
  done(error);
}

export async function setPublished(f: FormData) {
  const { db } = await requireAdmin();
  const table = text(f, "table");
  if (!["faqs", "testimonials", "posts"].includes(table)) done({ message: "tabla" });
  const { error } = await db.from(table).update({ published: text(f, "published") === "true" }).eq("id", text(f, "id"));
  done(error);
}
