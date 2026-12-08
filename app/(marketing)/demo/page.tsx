import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = { title: "Solicitar demo", alternates: { canonical: "/demo" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { ok, error } = await searchParams;
  return <section className="hero narrow"><h1>Solicitar demo</h1><LeadForm source="demo" ok={ok} error={error} /></section>;
}
