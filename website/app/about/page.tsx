import { Motion } from "@/components/nv/motion";
import { Brand } from "@/components/nv/brand";
import { Ecosystem } from "@/components/nv/ecosystem";
import { Lifecycle } from "@/components/nv/lifecycle";
import { Cta } from "@/components/nv/cta";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/about");

export default function About() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="wrap page-opening about-opening">
        <div>
          <h1>Sobre a NV Core</h1>
        </div>
        <div className="about-side">
          <div className="about-mark">
            <Brand symbolOnly />
          </div>
          <p className="lead">
            Somos uma empresa de desenvolvimento de software. Criamos e mantemos
            produtos próprios e desenvolvemos sites e sistemas sob medida pela
            NV Solutions.
          </p>
        </div>
      </section>
      <div className="surface-light">
        <section className="section wrap about-manifesto">
          <h2>Do planejamento ao uso</h2>
          <p>
            Planejamos o projeto com quem vai usá-lo, testamos os fluxos antes
            da entrega e alinhamos como a solução pode evoluir depois da
            publicação.
          </p>
          <Lifecycle />
        </section>
        <section
          className="section wrap principles"
          aria-labelledby="principles-title"
        >
          <h2 id="principles-title" className="sr-only">
            Como trabalhamos
          </h2>
          <article>
            <h3>Escopo combinado</h3>
            <p>
              Entendemos o problema e definimos prioridades com a empresa antes
              de começar.
            </p>
          </article>
          <article>
            <h3>Facilidade de uso</h3>
            <p>
              Desenhamos a navegação e os fluxos a partir das tarefas que cada
              pessoa precisa concluir.
            </p>
          </article>
          <article>
            <h3>Experiência com produtos próprios</h3>
            <p>
              Manter o NV Hub e o NV Med orienta nossas decisões sobre
              manutenção e evolução.
            </p>
          </article>
        </section>
      </div>
      <section className="section wrap">
        <div className="section-heading">
          <h2>O que desenvolvemos</h2>
        </div>
        <Ecosystem />
      </section>
      <Cta />
      <Motion route="/about" />
    </main>
  );
}
