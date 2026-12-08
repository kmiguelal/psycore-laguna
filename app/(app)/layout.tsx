import type { Metadata } from "next";
import Link from "next/link";
import ServiceWorker from "@/components/ServiceWorker";

// Área privada: sin analítica y sin indexación
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="wrap"><nav><strong><Link href="/">PsyCore Laguna</Link></strong></nav></header>
      <main className="wrap">{children}</main>
      <ServiceWorker />
    </>
  );
}
