import type { MetadataRoute } from "next";
import { configured, publicDb } from "@/lib/supabase";
import { SITE } from "@/lib/site";
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/blog", "/contacto", "/demo", "/privacidad"].map((p) => ({ url: SITE.url + p }));
  if (!configured()) return pages;
  const { data } = await publicDb().from("posts").select("slug,updated_at").eq("published", true);
  return [...pages, ...(data ?? []).map((p) => ({ url: `${SITE.url}/blog/${p.slug}`, lastModified: p.updated_at }))];
}
