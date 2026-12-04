import Link from "next/link";

export const projectCta = {
  title: "Tem um projeto em mente?",
  description: "Descreva seu projeto e continue a conversa pelo WhatsApp.",
  label: "Solicitar orçamento",
};

export function Cta({
  title = projectCta.title,
  description = projectCta.description,
  href = "/contact",
  label = projectCta.label,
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
