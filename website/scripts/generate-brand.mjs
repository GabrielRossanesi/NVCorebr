import { copyFile, mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import identity from "../lib/brand-identity.json" with { type: "json" };

const { brands, monogram, navy, white, version } = identity;
const root = new URL("../public/brand/", import.meta.url);

function svg(width, height, label, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${content}</svg>\n`;
}

function symbol(x, y, size, foreground, accent) {
  return `<g transform="translate(${x} ${y}) scale(${size / monogram.width})"><path fill="${foreground}" d="${monogram.leading}"/><path fill="${accent}" d="${monogram.accent}"/></g>`;
}

function outline(shape, x, y, color) {
  return `<path transform="translate(${x} ${y})" fill="${color}" fill-rule="evenodd" d="${shape.path}"/>`;
}

function lockup(brand, vertical, foreground, accent, full) {
  const { wordmark, tagline, name, descriptor } = brand;
  const markHeight = monogram.height;
  const wordWidth = Math.max(wordmark.width, full ? tagline.width : 0);
  const width = Math.ceil(
    vertical
      ? Math.max(monogram.width, wordWidth)
      : monogram.width + 12 + wordWidth,
  );
  const wordX = vertical ? (width - wordmark.width) / 2 : 112;
  const wordY = vertical
    ? markHeight + 10
    : full
      ? 1
      : (markHeight - wordmark.height) / 2;
  const taglineY = wordY + wordmark.height + 6;
  const height = Math.ceil(
    Math.max(
      markHeight,
      full ? taglineY + tagline.height : wordY + wordmark.height,
    ),
  );
  const art =
    symbol(
      vertical ? (width - monogram.width) / 2 : 0,
      0,
      monogram.width,
      foreground,
      accent,
    ) +
    outline(wordmark, wordX, wordY, foreground) +
    (full
      ? outline(
          tagline,
          vertical ? (width - tagline.width) / 2 : 112,
          taglineY,
          foreground,
        )
      : "");
  return svg(
    width + 8,
    height + 8,
    full ? `${name} · ${descriptor}` : name,
    `<g transform="translate(4 4)">${art}</g>`,
  );
}

async function faviconIco(source) {
  const sizes = [16, 32, 48];
  const data = await Promise.all(
    sizes.map((size) => sharp(source).resize(size, size).png().toBuffer()),
  );
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index;
    header[entry] = size;
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data[index].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data[index].length;
  }
  return Buffer.concat([header, ...data]);
}

const brandPreviews = [];
for (const [key, brand] of Object.entries(brands)) {
  const folder = new URL(`${key}/`, root);
  await mkdir(folder, { recursive: true });
  const save = (file, content) => writeFile(new URL(file, folder), content);
  for (const [theme, foreground, accent] of [
    ["light", white, brand.color],
    ["dark", navy, brand.color],
    ["mono-white", white, white],
    ["mono-dark", navy, navy],
  ]) {
    await save(
      `horizontal-${theme}.svg`,
      lockup(brand, false, foreground, accent, true),
    );
    await save(
      `vertical-${theme}.svg`,
      lockup(brand, true, foreground, accent, true),
    );
    await save(
      `symbol-${theme}.svg`,
      svg(106, 60, brand.name, symbol(3, 8.7, 100, foreground, accent)),
    );
    if (theme === "light" || theme === "dark") {
      await save(
        `lockup-${theme}.svg`,
        lockup(brand, false, foreground, accent, false),
      );
      await save(
        `wordmark-${theme}.svg`,
        svg(
          Math.ceil(brand.wordmark.width),
          brand.wordmark.height,
          brand.name,
          outline(brand.wordmark, 0, 0, foreground),
        ),
      );
    }
  }
  const icon = (inset, round) =>
    svg(
      512,
      512,
      brand.name,
      `<rect width="512" height="512" rx="${round}" fill="${navy}"/>` +
        symbol(
          inset,
          (512 - ((512 - 2 * inset) * monogram.height) / monogram.width) / 2,
          512 - 2 * inset,
          white,
          brand.color,
        ),
    );
  const app = Buffer.from(icon(72, 0));
  const maskable = Buffer.from(icon(88, 0));
  const favicon = Buffer.from(icon(48, 88));
  await save("favicon.svg", favicon);
  await save("favicon.ico", await faviconIco(favicon));
  await save("app-icon.svg", app);
  for (const size of [180, 192, 512]) {
    await save(
      `icon-${size}.png`,
      await sharp(app).resize(size, size).png().toBuffer(),
    );
  }
  await save("icon-maskable-512.png", await sharp(maskable).png().toBuffer());
  const social = svg(
    1080,
    1080,
    brand.name,
    `<rect width="1080" height="1080" fill="${navy}"/>` +
      symbol(310, 310, 460, white, brand.color) +
      `<g transform="translate(${(1080 - brand.wordmark.width * 3) / 2} 568) scale(3)">${outline(brand.wordmark, 0, 0, white)}</g>` +
      `<g transform="translate(${(1080 - brand.tagline.width * 3) / 2} 690) scale(3)">${outline(brand.tagline, 0, 0, white)}</g>`,
  );
  await save("social-square.svg", social);
  const square = await sharp(Buffer.from(social)).png().toBuffer();
  await save("social-square.png", square);
  brandPreviews.push(await sharp(square).resize(480, 480).toBuffer());
  const scale = 3.4;
  const graphicWidth =
    (112 + Math.max(brand.wordmark.width, brand.tagline.width)) * scale;
  const og = svg(
    1200,
    630,
    brand.name,
    `<rect width="1200" height="630" fill="${navy}"/>` +
      `<g transform="translate(${(1200 - graphicWidth) / 2} 241) scale(${scale})">${symbol(0, 0, 100, white, brand.color)}` +
      outline(brand.wordmark, 112, 1, white) +
      outline(brand.tagline, 112, 35, white) +
      "</g>",
  );
  await save(
    `og-${version}.jpg`,
    await sharp(Buffer.from(og))
      .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
      .toBuffer(),
  );
  for (const alias of ["symbol.svg", "reduced.svg"]) {
    await copyFile(new URL("symbol-light.svg", folder), new URL(alias, folder));
  }
}

await writeFile(
  new URL("ecossistema-nv.png", root),
  await sharp({
    create: { width: 1440, height: 480, channels: 3, background: navy },
  })
    .composite(
      brandPreviews.map((input, index) => ({
        input,
        left: index * 480,
        top: 0,
      })),
    )
    .png()
    .toBuffer(),
);
for (const name of ["favicon.svg", "favicon.ico"]) {
  await copyFile(new URL(`core/${name}`, root), new URL(`../${name}`, root));
}
await writeFile(
  new URL("brand-manifest.json", root),
  JSON.stringify(
    {
      version,
      tokens: {
        "brand-navy": navy,
        "brand-white": white,
        ...Object.fromEntries(
          Object.entries(brands).map(([key, brand]) => [
            `brand-${key}`,
            brand.color,
          ]),
        ),
      },
      geometry: "Mesmo monograma vetorial para Core, Hub e Med.",
      themes: {
        light: "Arte clara para fundo escuro",
        dark: "Arte escura para fundo claro",
      },
    },
    null,
    2,
  ) + "\n",
);
