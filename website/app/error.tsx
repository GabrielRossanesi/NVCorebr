"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main id="main" tabIndex={-1} className="wrap page-opening">
      <h1>Não foi possível carregar a página</h1>
      <button className="button primary" onClick={reset}>
        Tentar novamente
      </button>
    </main>
  );
}
