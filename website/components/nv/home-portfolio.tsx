import Link from "next/link";
import { homepageProjects, projectAnchor } from "@/lib/portfolio";
import { PortfolioLogoRail } from "./portfolio-logo-rail";

export function HomePortfolio() {
  const logos = homepageProjects.map(
    ({ slug, brandName, logo, homeLogo, logoBackground }) => ({
      href: `/projects#${projectAnchor(slug)}`,
      name: brandName,
      src: homeLogo ?? logo,
      background: logoBackground,
    }),
  );

  return (
    <section className="home-portfolio" aria-labelledby="home-portfolio-title">
      <PortfolioLogoRail
        logos={logos}
        heading={
          <h3 id="home-portfolio-title">
            {logos.length
              ? "Marcas que ganharam vida digital com a NV Core."
              : "Portfólio de sites e sistemas"}
          </h3>
        }
        action={
          <Link className="text-link portfolio-link" href="/projects">
            Conheça nossos projetos <span aria-hidden="true">→</span>
          </Link>
        }
      />
    </section>
  );
}
