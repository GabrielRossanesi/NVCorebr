import Link from "next/link";
import { homepageProjects, projectAnchor } from "@/lib/portfolio";
import { PortfolioLogoRail } from "./portfolio-logo-rail";

export function HomePortfolio() {
  const logos = homepageProjects.map(
    ({ slug, brandName, logo, logoMonochrome, logoBackground }) => ({
      href: `/projects#${projectAnchor(slug)}`,
      name: brandName,
      src: logo,
      mono: logoMonochrome,
      background: logoBackground,
    }),
  );

  return (
    <section
      className="surface-light home-portfolio"
      aria-labelledby="home-portfolio-title"
    >
      <div className="wrap home-portfolio-heading">
        <h2 id="home-portfolio-title">
          {logos.length
            ? "Marcas que ganharam vida digital com a NV Core."
            : "Portfólio de sites e sistemas"}
        </h2>
        <Link className="text-link portfolio-link" href="/projects">
          Conheça nossos projetos <span aria-hidden="true">→</span>
        </Link>
      </div>
      {logos.length > 0 && (
        <div className="wrap home-portfolio-logos">
          <PortfolioLogoRail logos={logos} />
        </div>
      )}
    </section>
  );
}
