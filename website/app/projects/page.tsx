import { Cta } from "@/components/nv/cta";
import { Motion } from "@/components/nv/motion";
import { PortfolioFilter } from "@/components/nv/portfolio-filter";
import { PortfolioProjectView } from "@/components/nv/portfolio-project";
import {
  portfolioCategories,
  portfolioProjects,
  projectAnchor,
  type PortfolioCategory,
} from "@/lib/portfolio";
import { pageMetadata } from "@/lib/site";
import "../portfolio.css";

export const metadata = pageMetadata("/projects");

export default function Projects() {
  const categories = (Object.keys(portfolioCategories) as PortfolioCategory[])
    .filter((id) => portfolioProjects.some(({ category }) => category === id))
    .map((id) => ({ id, label: portfolioCategories[id] }));
  const entries = portfolioProjects.map(({ slug, category }) => ({
    id: projectAnchor(slug),
    slug,
    category,
  }));

  return (
    <main id="main" tabIndex={-1}>
      <section className="surface-light" aria-labelledby="portfolio-title">
        <div className="wrap portfolio-opening">
          <h1 id="portfolio-title">Portfólio de projetos</h1>
          <p>Sites, landing pages e sistemas desenvolvidos pela NV Core.</p>
        </div>
      </section>
      <PortfolioFilter entries={entries} categories={categories}>
        {portfolioProjects.map((project, index) => (
          <PortfolioProjectView
            project={project}
            priority={index === 0}
            key={project.slug}
          />
        ))}
      </PortfolioFilter>
      <Cta
        title="Seu próximo projeto começa aqui."
        description="Desenvolvemos sites, landing pages, sistemas e soluções digitais sob medida para o seu negócio."
      />
      <Motion route="/projects" />
    </main>
  );
}
