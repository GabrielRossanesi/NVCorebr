import Image from "next/image";
import Link from "next/link";
import desktopPreview from "@/public/projects/nv-core-desktop.webp";
import mobilePreview from "@/public/projects/nv-core-mobile.webp";

export function WebProject() {
  return (
    <article className="web-project">
      <div className="web-project-media">
        <div className="web-project-desktop">
          <Image
            src={desktopPreview}
            alt="Página inicial da NV Core no computador, com o monograma e as conexões para produtos e serviços"
            sizes="(max-width: 800px) 88vw, 55vw"
          />
        </div>
        <div className="web-project-mobile">
          <Image
            src={mobilePreview}
            alt="Página inicial da NV Core no celular, com título e links de navegação"
            sizes="(max-width: 800px) 24vw, 13vw"
          />
        </div>
      </div>
      <div className="web-project-copy">
        <h3>Site institucional da NV Core</h3>
        <p>
          O próprio site da NV Core mostra como apresentamos serviços, produtos
          e canais de contato em uma experiência que se adapta ao computador e
          ao celular.
        </p>
        <Link className="text-link" href="/">
          Explorar o site
        </Link>
      </div>
    </article>
  );
}
