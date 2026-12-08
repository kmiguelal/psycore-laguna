import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = { title: "Contacto", alternates: { canonical: "/contacto" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { ok, error } = await searchParams;
  return <section className="hero narrow"><h1>Contacto</h1><LeadForm source="contact" ok={ok} error={error} /></section>;
}
