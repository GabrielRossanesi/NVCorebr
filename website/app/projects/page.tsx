import { Motion } from "@/components/nv/motion";
import Link from "next/link";
import { Brand } from "@/components/nv/brand";
import { ProductScene } from "@/components/nv/product-scene";
import { WebProject } from "@/components/nv/web-project";
import { Cta } from "@/components/nv/cta";
import { caseStudies, products } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/projects");

export default function Projects() {
  const cases = caseStudies.filter((project) => project.approved);
  return (
    <main id="main" tabIndex={-1}>
      <div className="surface-light">
        <section className="wrap page-opening projects-opening">
          <h1>Portfólio de sites e sistemas</h1>
          <p className="opening-description">
            Veja o site institucional da NV Core e conheça os sistemas que
            desenvolvemos como produtos próprios.
          </p>
        </section>
        <section className="section wrap web-services">
          <h2>Desenvolvimento web</h2>
          <WebProject />
          {cases.map((project) => (
            <article key={project.slug} className="published-case">
              <h3>{project.title}</h3>
              <dl>
                <dt>Desafio</dt>
                <dd>{project.challenge}</dd>
                <dt>Solução</dt>
                <dd>{project.solution}</dd>
                <dt>Resultado</dt>
                <dd>{project.result}</dd>
              </dl>
            </article>
          ))}
          <Link className="text-link" href="/solutions#web">
            Conhecer o serviço de criação de sites
          </Link>
        </section>
      </div>
      <section className="section wrap project-products">
        <h2>Sistemas que desenvolvemos</h2>
        <div className="project-index">
          {products.map((product) => (
            <Link
              className={`project-entry theme-${product.id}`}
              key={product.id}
              href={`/products/${product.id}`}
            >
              <div className="project-visual">
                <ProductScene id={product.id} compact />
              </div>
              <div className="project-caption">
                <h3>
                  <Brand name={product.id} />
                </h3>
                <span>{product.category}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <Cta />
      <Motion route="/projects" />
    </main>
  );
}
