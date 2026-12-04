import { Motion } from "@/components/nv/motion";
import { ProductShowcase } from "@/components/nv/product-showcase";
import { Ecosystem } from "@/components/nv/ecosystem";
import { Cta } from "@/components/nv/cta";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/products");

export default function Products() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="wrap page-opening products-opening">
        <h1>Produtos da NV Core</h1>
        <p className="opening-description">
          Conheça o NV Hub para gestão empresarial e o NV Med para gestão de
          escalas médicas.
        </p>
      </section>
      <section
        className="wrap products-explore-section"
        aria-labelledby="products-showcase-title"
      >
        <h2 className="sr-only" id="products-showcase-title">
          NV Hub e NV Med
        </h2>
        <ProductShowcase />
      </section>
      <section className="section wrap">
        <div className="section-heading">
          <h2>Produtos e serviços da NV Core</h2>
        </div>
        <Ecosystem />
      </section>
      <Cta
        title="Quer conhecer um produto?"
        description="Escolha o NV Hub ou o NV Med e fale com nossa equipe."
        href="/contact?intent=product"
        label="Falar sobre os produtos"
      />
      <Motion route="/products" />
    </main>
  );
}
