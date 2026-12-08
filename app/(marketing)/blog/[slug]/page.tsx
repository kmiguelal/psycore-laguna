import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { configured, publicDb } from "@/lib/supabase";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function getPost(slug: string) {
  if (!configured()) return null;
  return (await publicDb().from("posts").select("*").eq("slug", slug).eq("published", true).maybeSingle()).data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt, alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.created_at, images: ["/opengraph-image"] } };
}

export default async function Post({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt,
    datePublished: post.created_at, dateModified: post.updated_at, mainEntityOfPage: `${SITE.url}/blog/${post.slug}` };
  return (
    <article className="hero">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <h1>{post.title}</h1>
      {/* Formato simple: párrafos separados por línea en blanco; "## " para subtítulos */}
      {String(post.body).split(/\r?\n\s*\r?\n/).map((b, i) => b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>)}
    </article>
  );
}
