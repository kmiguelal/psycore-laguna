import Link from "next/link";
import Analytics from "@/components/Analytics";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="site-header"><nav className="wrap site-nav">
        <Link className="brand-link" href="/"><span className="brand-mark" aria-hidden="true">P</span><span>PsyCore <em>Laguna</em></span></Link>
        <div className="nav-links">
          <Link href="/#solucion">Producto</Link><Link href="/#planes">Planes</Link><Link href="/blog">Blog</Link>
        </div>
        <div className="nav-actions">
          <Link className="nav-login" href="/login">Entrar</Link>
          <Link className="btn btn-primary nav-cta" href="/registro">Crear cuenta gratis</Link>
        </div>
      </nav></header>
      <main className="wrap">{children}</main>
      <footer className="site-footer"><div className="wrap footer-inner"><span>© PsyCore Laguna</span><span>Herramientas para una práctica más ordenada.</span><Link href="/privacidad">Aviso de privacidad</Link><Link href="/contacto">Contacto</Link></div></footer>
      <Analytics />
    </>
  );
}
