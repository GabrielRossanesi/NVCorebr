import { Brand, monogramPath } from "./brand";
import type { ProductId } from "@/lib/content";
import { ProductInterface } from "./product-interface";

const signatures = {
  hub: {
    title: "Gestão",
    caption: "Versão demonstrativa com dados fictícios",
  },
  med: {
    title: "Escalas",
    caption: "Interface ilustrativa com dados fictícios",
  },
};

export function ProductScene({
  id,
  compact = false,
}: {
  id: ProductId;
  compact?: boolean;
}) {
  const signature = signatures[id];
  return (
    <figure
      className={`product-scene scene-${id} theme-${id} ${compact ? "scene-compact" : ""}`}
    >
      <div className="scene-canvas" aria-hidden="true">
        <div className="scene-plane scene-plane-back" data-scene-part="" />
        <div className="scene-plane scene-plane-front" data-scene-part="" />
        <div className="scene-axis axis-horizontal" />
        <div className="scene-axis axis-vertical" />
        <ProductInterface id={id} />
        <div className="scene-core" data-scene-part="">
          <svg viewBox="0 0 106 60" fill="currentColor">
            <path d={monogramPath} />
          </svg>
          <span>NV CORE</span>
        </div>
        <div className="scene-satellite satellite-a" data-scene-part="">
          <Brand name={id} symbolOnly />
        </div>
        <div className="scene-satellite satellite-b" data-scene-part="">
          <span>{signature.title}</span>
        </div>
      </div>
      <figcaption>
        <small>{signature.caption}</small>
      </figcaption>
    </figure>
  );
}
