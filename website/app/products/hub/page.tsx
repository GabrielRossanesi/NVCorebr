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
          <h1>Gestão empresarial em um só lugar</h1>
          <p className="opening-description">
            Organize clientes e tarefas da equipe em uma plataforma para
            agências, consultorias e empresas de serviços.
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
        <h2>Clientes e tarefas da equipe</h2>
        <div>
          <p>
            Consulte os cadastros de clientes e organize as atividades do dia,
            da semana ou do mês. Os módulos disponíveis dependem das permissões
            e da configuração da organização.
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
          <h3>Leads e propostas na demonstração</h3>
          <p>
            Na versão demonstrativa, explore a lista e o quadro de leads por
            etapa e o fluxo de propostas.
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
        title="Quer conhecer o NV Hub?"
        description="Fale com nossa equipe sobre os recursos da plataforma para sua empresa."
        href={contact}
        label="Conversar sobre o NV Hub"
      />
      <Motion route="/products/hub" />
    </main>
  );
}
