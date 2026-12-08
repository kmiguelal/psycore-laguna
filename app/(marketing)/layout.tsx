import Link from "next/link";
import Analytics from "@/components/Analytics";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="wrap"><nav>
        <strong><Link href="/">PsyCore Laguna</Link></strong>
        <Link href="/blog">Blog</Link><Link href="/contacto">Contacto</Link>
        <Link href="/login">Entrar</Link><Link className="btn" href="/registro">Comenzar gratis</Link>
      </nav></header>
      <main className="wrap">{children}</main>
      <footer className="wrap">© PsyCore Laguna · <Link href="/privacidad">Aviso de privacidad</Link></footer>
      <Analytics />
    </>
  );
}
