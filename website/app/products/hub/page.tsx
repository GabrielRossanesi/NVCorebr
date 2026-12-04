import { Motion } from "@/components/nv/motion";
import Link from "next/link";
import { Brand } from "@/components/nv/brand";
import { ProductScene } from "@/components/nv/product-scene";
import { Cta } from "@/components/nv/cta";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/products/hub");
const contact = "/contact?intent=product&product=hub";

export default function Hub() {
  return (
    <main id="main" tabIndex={-1} className="theme-hub">
      <section className="wrap page-opening hub-opening">
        <div>
          <Link className="back-link" href="/products">
            Todos os produtos
          </Link>
          <Brand name="hub" />
          <h1>Gestão de clientes e tarefas</h1>
          <p className="opening-description">
            Para agências, consultorias e empresas de serviços que precisam
            acompanhar o trabalho da equipe.
          </p>
          <Link className="button product-button" href={contact}>
            Falar sobre o NV Hub
          </Link>
        </div>
        <ProductScene id="hub" />
      </section>
      <section className="section wrap product-statement">
        <span className="statement-glyph">
          <Brand symbolOnly name="hub" />
        </span>
        <h2>Recursos do NV Hub</h2>
        <div>
          <p>
            Os módulos disponíveis dependem das permissões e da configuração da
            sua empresa.
          </p>
        </div>
      </section>
      <section className="wrap product-modules" aria-label="Recursos do NV Hub">
        <article>
          <h3>Clientes</h3>
          <p>Cadastre e consulte as informações dos clientes da empresa.</p>
        </article>
        <article>
          <h3>Planejamento de tarefas</h3>
          <p>
            Acompanhe as atividades da equipe nas visões diária, semanal e
            mensal.
          </p>
        </article>
        <article>
          <h3>Demonstração de leads e propostas</h3>
          <p>
            Veja a lista de leads, o quadro por etapa e o fluxo de propostas.
          </p>
        </article>
      </section>
      <section className="wrap product-siblings">
        <p>Conheça também</p>
        <Link href="/products/med">
          <Brand name="med" />
          <span>Gestão de escalas médicas</span>
        </Link>
      </section>
      <Cta
        title="Dúvidas sobre o NV Hub?"
        description="Tire dúvidas sobre os recursos disponíveis para sua equipe."
        href={contact}
        label="Falar sobre o NV Hub"
      />
      <Motion route="/products/hub" />
    </main>
  );
}
