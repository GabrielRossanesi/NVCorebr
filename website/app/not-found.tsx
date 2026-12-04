import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="wrap page-opening not-found">
      <p className="section-label">Erro 404</p>
      <h1>Página não encontrada</h1>
      <p>A página pode ter mudado de endereço.</p>
      <div className="actions">
        <Link href="/" className="button primary">
          Voltar à NV Core
        </Link>
        <Link href="/products" className="text-link">
          Explorar produtos
        </Link>
      </div>
    </main>
  );
}
