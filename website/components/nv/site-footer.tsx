import Link from "next/link";
import { Brand } from "./brand";
import { primaryServices, products } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="footer wrap">
      <div className="footer-top">
        <Link href="/" aria-label="NV Core, início">
          <Brand />
        </Link>
        <p>Sites e sistemas para empresas</p>
        <Link className="text-link" href="/contact">
          Solicitar orçamento
        </Link>
      </div>
      <div className="footer-columns">
        <div>
          <p>Desenvolvemos produtos próprios e soluções digitais sob medida.</p>
        </div>
        <nav aria-label="Produtos no rodapé">
          <h2>Produtos</h2>
          {products.map(({ id, name }) => (
            <Link key={id} href={`/products/${id}`}>
              {name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Soluções no rodapé">
          <h2>NV Solutions</h2>
          {primaryServices.map(({ id, title }) => (
            <Link key={id} href={`/solutions#${id}`}>
              {title}
            </Link>
          ))}
          <Link href="/solutions">Todos os serviços</Link>
        </nav>
        <nav aria-label="Empresa no rodapé">
          <h2>Empresa</h2>
          <Link href="/about">A NV Core</Link>
          <Link href="/projects">Projetos</Link>
          <Link href="/contact">Contato</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <small>© {new Date().getFullYear()} NV Core</small>
        <a href="#main">Voltar ao início</a>
      </div>
    </footer>
  );
}
