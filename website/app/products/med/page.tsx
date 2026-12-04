import { Motion } from "@/components/nv/motion";
import Link from "next/link";
import { Brand } from "@/components/nv/brand";
import { ProductScene } from "@/components/nv/product-scene";
import { Cta } from "@/components/nv/cta";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/products/med");
const contact = "/contact?intent=product&product=med";

export default function Med() {
  return (
    <main id="main" tabIndex={-1} className="theme-med">
      <section className="wrap page-opening med-opening">
        <div className="med-title">
          <Link className="back-link" href="/products">
            Todos os produtos
          </Link>
          <Brand name="med" />
          <h1>Gestão de escalas médicas</h1>
          <p className="opening-description">
            Organize plantões por unidade e setor. Acompanhe a cobertura dos
            turnos e a documentação dos profissionais.
          </p>
          <Link href={contact} className="button product-button">
            Falar sobre o NV Med
          </Link>
        </div>
        <ProductScene id="med" />
      </section>
      <section className="section wrap med-editorial">
        <h2>Plantões e profissionais na mesma escala</h2>
        <div className="med-text">
          <p>
            Consulte a escala semanal ou mensal por unidade, setor e
            profissional. Identifique vagas e conflitos de horário e acompanhe o
            recebimento, a análise e a validade dos documentos.
          </p>
        </div>
      </section>
      <section className="wrap med-flow" aria-label="Cobertura de plantões">
        <div>
          <h3>Cobertura por turno</h3>
          <p>
            Veja quais turnos estão completos e quais ainda têm vagas ou
            aguardam confirmação.
          </p>
        </div>
        <div className="coverage-legend">
          <span>
            <i />
            Completo
          </span>
          <span>
            <i />
            Vaga aberta
          </span>
          <span>
            <i />
            Confirmação pendente
          </span>
        </div>
      </section>
      <section className="wrap product-siblings">
        <p>Conheça também</p>
        <Link href="/products/hub">
          <Brand name="hub" />
          <span>Gestão empresarial</span>
        </Link>
      </section>
      <Cta
        title="Quer conhecer o NV Med?"
        description="Fale com nossa equipe sobre a gestão de escalas da sua operação."
        href={contact}
        label="Conversar sobre o NV Med"
      />
      <Motion route="/products/med" />
    </main>
  );
}
