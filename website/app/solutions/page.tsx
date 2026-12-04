import Link from "next/link";
import { Motion } from "@/components/nv/motion";
import { Brand } from "@/components/nv/brand";
import { Capabilities } from "@/components/nv/capabilities";
import { EngineeringVisual } from "@/components/nv/engineering-visual";
import { WebProject } from "@/components/nv/web-project";
import { Cta } from "@/components/nv/cta";
import { primaryServices, processSteps } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { serviceSchema } from "@/lib/structured-data";

export const metadata = pageMetadata("/solutions");

export default function Solutions() {
  return (
    <main id="main" tabIndex={-1} className="theme-solutions">
      <section className="solutions-opening wrap page-opening">
        <div>
          <Brand name="solutions" />
          <h1>Criação de sites e sistemas personalizados</h1>
          <p className="opening-description">
            Desenvolvemos sites institucionais, landing pages, CRM e sistemas
            web para os processos da sua empresa.
          </p>
          <Link href="/contact" className="button primary">
            Solicitar orçamento
          </Link>
        </div>
        <EngineeringVisual />
      </section>
      <div className="surface-light">
        <section className="section wrap web-services">
          <div className="section-heading">
            <h2>Sites e landing pages na prática</h2>
            <p>
              Um site institucional apresenta a empresa e seus serviços. Uma
              landing page concentra a atenção em uma oferta ou campanha.
            </p>
          </div>
          <WebProject />
          <div className="actions">
            {primaryServices.slice(0, 2).map((service) => (
              <Link
                key={service.id}
                className="text-link"
                href={`/contact?intent=${service.intent}`}
              >
                {service.action}
              </Link>
            ))}
          </div>
        </section>
      </div>
      <section className="section wrap solutions-capabilities">
        <div className="section-heading">
          <h2>Serviços da NV Solutions</h2>
          <p>
            Escolha um serviço para conhecer os detalhes e pedir um orçamento.
          </p>
        </div>
        <Capabilities />
      </section>
      <div className="surface-light">
        <section className="section wrap process-section">
          <div className="process-intro">
            <h2>Do orçamento à publicação</h2>
            <p>Alinhamos as etapas com você, da primeira conversa à entrega.</p>
          </div>
          <div className="process-timeline">
            <span className="process-rail" aria-hidden="true" />
            <ol className="process-list">
              {processSteps.map((step, i) => (
                <li key={step.title}>
                  <span className="process-number" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
      <Cta />
      {serviceSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serviceSchema }}
        />
      )}
      <Motion route="/solutions" />
    </main>
  );
}
