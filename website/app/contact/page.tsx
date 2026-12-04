import { Motion } from "@/components/nv/motion";
import { ContactForm } from "@/components/nv/contact-form";
import { intentions } from "@/lib/contact";
import { productIds } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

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
          <h1>Solicite um orçamento</h1>
          <p className="opening-description">
            Conte o que sua empresa precisa. Você pode pedir um orçamento ou
            tirar dúvidas sobre o NV Hub e o NV Med pelo WhatsApp.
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
