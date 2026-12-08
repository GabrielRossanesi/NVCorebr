import type { ProductId } from "./content";
import projectData from "./portfolio-projects.json";

export const portfolioCategories = {
  sites: "Sites institucionais",
  landing: "Landing pages",
  systems: "Sistemas e plataformas",
  demos: "Projetos demonstrativos",
} as const;

export type PortfolioCategory = keyof typeof portfolioCategories;
export type ProjectImage = { src: string; alt: string };

export type PortfolioProject = {
  slug: string;
  name: string;
  brandName: string;
  category: PortfolioCategory;
  description: string;
  href?: string;
  productionUrl?: string;
  logo: string;
  logoMonochrome?: string;
  logoOnDark?: string;
  logoBackground?: "dark";
  screenshots?: { desktop: ProjectImage; mobile: ProjectImage };
  productScene?: ProductId;
  features: string[];
  projectType: "client" | "product" | "own-site" | "demo";
  displayOrder: number;
  active: boolean;
  approved: boolean;
  showOnHomepage: boolean;
  showOnPortfolio: boolean;
  lastCaptureAt?: string;
};

const approvedProjects = (projectData as PortfolioProject[])
  .filter(({ active, approved }) => active === true && approved === true)
  .sort((a, b) => a.displayOrder - b.displayOrder);

export const portfolioProjects = approvedProjects.filter(
  ({ showOnPortfolio }) => showOnPortfolio === true,
);

export const homepageProjects = portfolioProjects.filter(
  ({ showOnHomepage, projectType }) =>
    showOnHomepage === true && projectType === "client",
);

export function projectAnchor(slug: string) {
  return `projeto-${slug}`;
}
