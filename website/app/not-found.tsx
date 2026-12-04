import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="wrap page-opening not-found">
      <h1>Página não encontrada</h1>
      <div className="actions">
        <Link href="/" className="button primary">
          Ir para a página inicial
        </Link>
        <Link href="/products" className="text-link">
          Explorar produtos
        </Link>
      </div>
    </main>
  );
}
