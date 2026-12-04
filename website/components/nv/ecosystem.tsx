import Link from "next/link";
import { Brand } from "./brand";
import { products } from "@/lib/content";

export function Ecosystem() {
  return (
    <div className="ecosystem-map">
      <div className="ecosystem-core">
        <Brand />
      </div>
      <svg
        className="ecosystem-lines"
        viewBox="0 0 1000 180"
        fill="none"
        aria-hidden="true"
      >
        <path
          data-nv-line=""
          d="M500 0V65H250V180M500 65H750V180"
          stroke="#5e87bc"
          strokeWidth="1"
        />
      </svg>
      <div className="ecosystem-branches">
        <div>
          <Link className="ecosystem-branch" href="/products">
            <h3>Produtos próprios</h3>
          </Link>
          <div className="ecosystem-children">
            {products.map(({ id }) => (
              <Link href={`/products/${id}`} key={id}>
                <Brand name={id} />
              </Link>
            ))}
          </div>
        </div>
        <div>
          <Link className="ecosystem-branch" href="/solutions">
            <Brand name="solutions" />
            <h3>Desenvolvimento sob medida</h3>
          </Link>
          <p className="ecosystem-service">
            Sites, landing pages, CRM, sistemas, ERP, APIs, integrações e
            automações.
          </p>
        </div>
      </div>
    </div>
  );
}
