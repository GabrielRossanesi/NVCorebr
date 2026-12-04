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
          <p className="intro-label">
            <span className="small-core" />
            Products & engineering
          </p>
          <h1>
            Tecnologia
            <br />
            com um
            <br />
            núcleo próprio.
          </h1>
          <p className="hero-description">
            Desenvolvemos produtos próprios e criamos sistemas, plataformas e
            integrações sob medida para empresas.
          </p>
          <div className="actions">
            <Link className="button primary" href="/solutions">
              Ver soluções sob medida
            </Link>
            <Link className="text-link" href="/products">
              Explore os produtos NV
            </Link>
          </div>
        </div>
        <CoreDiagram />
        <div className="hero-bottom">
          <span>Produtos próprios. Engenharia sob medida.</span>
          <a href="#ecosystem">
            Produtos e soluções <span className="scroll-line" />
          </a>
        </div>
      </section>
      <div className="surface-light">
        <section id="ecosystem" className="section wrap home-services">
          <div className="section-heading">
            <h2>Sites, landing pages, CRM e sistemas para sua empresa</h2>
            <div>
              <p>
                Da presença online à organização das rotinas de trabalho,
                criamos soluções digitais sob medida.
              </p>
              <Link className="button primary" href="/contact">
                Solicitar orçamento
              </Link>
            </div>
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
            <h2>Soluções sob medida para sua empresa</h2>
            <p>
              Na NV Solutions, você também pode contratar ERP, APIs, integrações
              e automações para conectar ferramentas e organizar sua operação.
            </p>
            <Link href="/solutions" className="text-link">
              Conhecer todos os serviços
            </Link>
          </div>
          <Capabilities overview />
        </section>
      </div>
      <div className="surface-light">
        <section className="section wrap home-project">
          <h2>Projetos e portfólio</h2>
          <WebProject />
          <Link className="text-link" href="/projects">
            Ver todos os projetos
          </Link>
        </section>
      </div>
      <section className="section wrap home-products">
        <div className="section-heading">
          <h2>Nossos produtos</h2>
          <p>Desenvolvemos e mantemos o NV Hub e o NV Med.</p>
        </div>
        <ProductShowcase />
      </section>
      <div className="surface-light">
        <section className="section wrap home-differentials">
          <div className="section-heading">
            <h2>Como trabalhamos</h2>
            <p>
              A experiência de manter nossos próprios produtos orienta as
              decisões que tomamos com cada cliente.
            </p>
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
