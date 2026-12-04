import Link from "next/link";
import { Motion } from "@/components/nv/motion";
import { CoreDiagram } from "@/components/nv/core-diagram";
import { ProductShowcase } from "@/components/nv/product-showcase";
import { Capabilities } from "@/components/nv/capabilities";
import { Convergence } from "@/components/nv/convergence";
import { WebProject } from "@/components/nv/web-project";
import { Brand } from "@/components/nv/brand";
import { primaryServices } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>
            Tecnologia
            <br />
            com um
            <br />
            núcleo próprio.
          </h1>
          <p className="hero-description">
            Criamos sites, landing pages, CRM e sistemas sob medida. Também
            desenvolvemos o NV Hub e o NV Med.
          </p>
          <div className="actions">
            <Link className="button primary" href="/solutions">
              Ver serviços
            </Link>
            <Link className="text-link" href="/products">
              Ver produtos
            </Link>
          </div>
        </div>
        <CoreDiagram />
        <div className="hero-bottom">
          <a href="#ecosystem">
            Serviços sob medida <span className="scroll-line" />
          </a>
        </div>
      </section>
      <div className="surface-light">
        <section id="ecosystem" className="section wrap home-services">
          <div className="section-heading">
            <h2>Sites e sistemas sob medida</h2>
            <Link className="button primary" href="/contact">
              Solicitar orçamento
            </Link>
          </div>
          <div className="service-grid">
            {primaryServices.map((service) => (
              <article key={service.id}>
                <h3>
                  <Link href={`/solutions#${service.id}`}>{service.title}</Link>
                </h3>
                <p>{service.summary}</p>
                <Link
                  className="text-link"
                  href={`/contact?intent=${service.intent}`}
                >
                  {service.action}
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>
      <div className="surface-navy">
        <section className="section wrap home-solutions">
          <div className="home-solutions-copy">
            <Brand name="solutions" />
            <h2>ERP, APIs, integrações e automações</h2>
            <p>Conecte sistemas e organize as rotinas da empresa.</p>
            <Link href="/solutions" className="text-link">
              Conhecer todos os serviços
            </Link>
          </div>
          <Capabilities overview />
        </section>
      </div>
      <div className="surface-light">
        <section className="section wrap home-project">
          <h2>Portfólio</h2>
          <WebProject showSiteLink={false} />
          <Link className="text-link" href="/projects">
            Ver portfólio
          </Link>
        </section>
      </div>
      <section className="section wrap home-products">
        <div className="section-heading">
          <h2>Nossos produtos</h2>
        </div>
        <ProductShowcase />
      </section>
      <div className="surface-light">
        <section className="section wrap home-differentials">
          <div className="section-heading">
            <h2>Como trabalhamos</h2>
          </div>
          <div className="service-grid">
            <article>
              <h3>Escopo claro</h3>
              <p>
                Entendemos a necessidade da empresa e alinhamos as prioridades
                antes de desenvolver.
              </p>
            </article>
            <article>
              <h3>Foco em quem usa</h3>
              <p>
                Projetamos as telas e os fluxos para as pessoas que vão usar o
                site ou sistema.
              </p>
            </article>
            <article>
              <h3>Entrega planejada</h3>
              <p>
                Revisamos o projeto com sua equipe e preparamos a solução para
                entrar em uso.
              </p>
            </article>
          </div>
          <Link className="text-link" href="/about">
            Conhecer a NV Core
          </Link>
        </section>
      </div>
      <Convergence />
      <Motion route="/" />
    </main>
  );
}
