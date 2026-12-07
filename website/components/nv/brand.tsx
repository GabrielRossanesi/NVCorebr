import Image from "next/image";
import identity from "@/lib/brand-identity.json";

export type BrandName = "core" | "solutions" | "hub" | "med";
export const brandNames = {
  core: "Core",
  solutions: "Solutions",
  hub: "Hub",
  med: "Med",
};
const { monogram, brands, version } = identity;
export const monogramPath = monogram.leading + monogram.accent;
export const symbolPaths: Record<BrandName, string> = {
  core: monogramPath,
  solutions: "M4 30 29 5h14L18 30l25 25H29ZM63 5h14l25 25-25 25H63l25-25Z",
  hub: monogramPath,
  med: monogramPath,
};

export function BrandMarkPaths({ name = "core" }: { name?: BrandName }) {
  if (name === "solutions")
    return <path d={symbolPaths.solutions} fill="currentColor" />;
  return (
    <g transform="translate(3 8.7)">
      <path d={monogram.leading} fill="var(--brand-white)" />
      <path d={monogram.accent} fill={`var(--brand-${name})`} />
    </g>
  );
}

export function BrandLogo({
  name = "core",
  variant = "horizontal",
  theme = "dark",
  size = variant === "monogram" ? 48 : 160,
  className,
  label = `NV ${brandNames[name]}`,
}: {
  name?: Exclude<BrandName, "solutions">;
  variant?: "horizontal" | "vertical" | "monogram";
  theme?: "light" | "dark" | "mono-white" | "mono-dark";
  size?: number;
  className?: string;
  label?: string;
}) {
  const file = variant === "monogram" ? "symbol" : variant;
  const artwork = brands[name];
  const wordWidth = Math.max(artwork.wordmark.width, artwork.tagline.width);
  const [width, height] = {
    horizontal: [Math.ceil(112 + wordWidth) + 8, 51],
    vertical: [Math.ceil(Math.max(monogram.width, wordWidth)) + 8, 101],
    monogram: [106, 60],
  }[variant];
  const suffix =
    theme === "dark" ? "light" : theme === "light" ? "dark" : theme;
  return (
    <Image
      unoptimized
      src={`/brand/${name}/${file}-${suffix}.svg?${version}`}
      alt={label}
      width={size}
      height={Math.round((size * height) / width)}
      className={className}
      style={{ height: "auto", maxWidth: "100%" }}
    />
  );
}

export function Brand({
  name = "core",
  symbolOnly = false,
  className = "",
}: {
  name?: BrandName;
  symbolOnly?: boolean;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`NV ${brandNames[name]}`}
      className={`brand brand-${name} ${className}`}
    >
      <svg
        className="brand-symbol"
        viewBox="0 0 106 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <BrandMarkPaths name={name} />
      </svg>
      {!symbolOnly &&
        (name === "solutions" ? (
          <span aria-hidden="true" className="brand-wordmark">
            nv<span>{brandNames[name].toLowerCase()}</span>
          </span>
        ) : (
          <span aria-hidden="true" className="brand-wordmark">
            <svg
              className="brand-wordmark-outline"
              viewBox={`0 0 ${brands[name].wordmark.width} 28`}
              fill="currentColor"
            >
              <path d={brands[name].wordmark.path} fillRule="evenodd" />
            </svg>
          </span>
        ))}
    </span>
  );
}
