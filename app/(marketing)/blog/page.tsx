import type { Metadata } from "next";
import Link from "next/link";
import { configured, publicDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Blog", alternates: { canonical: "/blog" } };

export default async function Blog() {
  const posts = configured()
    ? (await publicDb().from("posts").select("slug,title,excerpt").eq("published", true).order("created_at", { ascending: false })).data ?? []
    : [];
  return (
    <section className="hero"><h1>Blog</h1>
      {posts.length === 0 && <p>Pronto publicaremos artículos.</p>}
      {posts.map((p) => <article key={p.slug}><h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2><p>{p.excerpt}</p></article>)}
    </section>
  );
}
