import Image from "next/image";
import Link from "next/link";
import { ProductScene } from "./product-scene";
import { portfolioCategories, type PortfolioProject } from "@/lib/portfolio";

function ProjectScreenshots({
  screenshots,
  priority,
}: {
  screenshots: NonNullable<PortfolioProject["screenshots"]>;
  priority: boolean;
}) {
  return (
    <div className="portfolio-screens">
      <div className="portfolio-desktop" data-portfolio-image>
        <Image
          src={screenshots.desktop.src}
          alt={screenshots.desktop.alt}
          width={1920}
          height={1080}
          sizes="(max-width: 799px) 84vw, (max-width: 1600px) 50vw, 810px"
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
        />
      </div>
      <div className="portfolio-mobile" data-portfolio-image>
        <Image
          src={screenshots.mobile.src}
          alt={screenshots.mobile.alt}
          width={390}
          height={844}
          sizes="(max-width: 799px) 20vw, (max-width: 1600px) 12vw, 176px"
        />
      </div>
    </div>
  );
}

export function PortfolioProjectView({
  project,
  priority,
}: {
  project: PortfolioProject;
  priority: boolean;
}) {
  const { screenshots, productScene, projectType } = project;
  const href = project.href ?? project.productionUrl;

  return (
    <div className="wrap portfolio-project-inner">
      <div className="portfolio-visual">
        {screenshots ? (
          <>
            <ProjectScreenshots screenshots={screenshots} priority={priority} />
            {projectType === "product" && (
              <p className="portfolio-media-note">Ambiente demonstrativo</p>
            )}
          </>
        ) : productScene ? (
          <ProductScene id={productScene} compact />
        ) : null}
      </div>
      <div className="portfolio-project-copy">
        <div
          className="portfolio-brand"
          data-logo-background={project.logoBackground}
        >
          <Image
            src={project.logo}
            alt=""
            width={152}
            height={56}
            unoptimized
            className={
              project.logoOnDark ? "portfolio-brand-on-light" : undefined
            }
          />
          {project.logoOnDark && (
            <Image
              src={project.logoOnDark}
              alt=""
              width={152}
              height={56}
              unoptimized
              className="portfolio-brand-on-dark"
            />
          )}
        </div>
        <p className="portfolio-project-category">
          {portfolioCategories[project.category]}
          {projectType === "product" && <span>Produto próprio</span>}
        </p>
        <h2 id={`${project.slug}-title`}>{project.name}</h2>
        <p>{project.description}</p>
        {project.features.length > 0 && (
          <ul className="portfolio-features">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        )}
        {href &&
          (href.startsWith("/") ? (
            <Link className="text-link portfolio-link" href={href}>
              {projectType === "product"
                ? `Conhecer ${project.name}`
                : "Visitar o site"}
            </Link>
          ) : (
            <a
              className="text-link portfolio-link"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visitar o site{" "}
              <span className="sr-only">
                de {project.brandName} (abre em nova aba)
              </span>
            </a>
          ))}
      </div>
    </div>
  );
}
