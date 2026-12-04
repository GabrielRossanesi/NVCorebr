import { Motion } from "@/components/nv/motion";
import { ContactForm } from "@/components/nv/contact-form";
import { intentions } from "@/lib/contact";
import { productIds } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata = pageMetadata("/contact");

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const intent =
    intentions.find((item) => item.id === params.intent)?.id ??
    (params.intent === "crm-erp" ? "crm" : "software");
  const product = productIds.find((id) => id === params.product) ?? "";

  return (
    <main id="main" tabIndex={-1}>
      <section className="wrap contact-opening">
        <div className="contact-intro">
          <h1>Contato e orçamento</h1>
          <p className="opening-description">
            Use o formulário para pedir orçamento ou tirar dúvidas. Se preferir,{" "}
            <a
              className="contact-direct"
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Fale direto no WhatsApp (abre em nova aba)"
            >
              fale direto no WhatsApp
            </a>
            .
          </p>
        </div>
        <ContactForm
          key={intent + ":" + product}
          initialIntent={intent}
          initialProduct={product}
        />
      </section>
      <Motion route="/contact" />
    </main>
  );
}
