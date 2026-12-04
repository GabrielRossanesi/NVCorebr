import Link from "next/link";
export function Cta({
  title = "Vamos conversar sobre seu projeto?",
  description = "Conte o que a sua empresa precisa e peça um orçamento à nossa equipe.",
  href = "/contact",
  label = "Solicitar orçamento",
}: {
  title?: string;
  description?: string;
  href?: string;
  label?: string;
}) {
  return (
    <section className="closing wrap">
      <span className="closing-core" aria-hidden="true" />
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <Link className="button primary" href={href}>
        {label}
      </Link>
    </section>
  );
}
