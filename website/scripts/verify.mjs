import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  statSync,
} from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import ts from "typescript";
import {
  driverMessageSchema,
  grantsSchema,
  invocationSchema,
  sessionOptionsSchema,
} from "./connector-preview/protocol.mjs";

const temp = resolve(".tooling/verify");
mkdirSync(temp, { recursive: true });
function compile(source, destination, replacements = []) {
  let input = readFileSync(source, "utf8");
  for (const [from, to] of replacements) input = input.replaceAll(from, to);
  writeFileSync(
    resolve(temp, destination),
    ts.transpileModule(input, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  );
}
compile("lib/content.ts", "content.mjs");
compile("lib/contact.ts", "contact.mjs", [["./content", "./content.mjs"]]);
compile("lib/whatsapp.ts", "whatsapp.mjs", [["./contact", "./contact.mjs"]]);
compile("lib/pages.ts", "pages.mjs");
compile("lib/site.ts", "site.mjs", [["./pages", "./pages.mjs"]]);
compile("app/sitemap.ts", "sitemap.mjs", [["@/lib/site", "./site.mjs"]]);
compile("app/robots.ts", "robots.mjs", [["@/lib/site", "./site.mjs"]]);
const { contactSchema } = await import(
  pathToFileURL(resolve(temp, "contact.mjs")).href
);
const { formatContactMessage, whatsappUrl } = await import(
  pathToFileURL(resolve(temp, "whatsapp.mjs")).href
);
const base = {
  intent: "software",
  name: "Teste QA",
  email: "",
  company: "",
  product: "",
  context: "",
  message: "Integração com ações & dados?\nUma segunda linha.",
};
assert.ok(contactSchema.safeParse(base).success);
assert.ok(!contactSchema.safeParse({ ...base, email: "invalid" }).success);
assert.ok(!contactSchema.safeParse({ ...base, name: "" }).success);
assert.ok(!contactSchema.safeParse({ ...base, message: "" }).success);
assert.ok(
  !contactSchema.safeParse({ ...base, intent: "product", product: "" }).success,
);
assert.deepEqual(
  contactSchema.parse({
    intent: "software",
    name: "  Teste QA  ",
    message: `  ${base.message}  `,
  }),
  base,
);
const contactIssues = [
  [{ ...base, name: undefined }, "name"],
  [{ ...base, email: null }, "email"],
  [{ ...base, message: [base.message] }, "message"],
  [{ ...base, context: "x".repeat(501) }, "context"],
  [{ ...base, intent: "product", product: "unknown" }, "product"],
  [{ ...base, unexpected: true }, ""],
];
for (const [input, field] of contactIssues) {
  const parsed = contactSchema.safeParse(input);
  assert.equal(parsed.success, false);
  assert.ok(parsed.error.issues.every(({ path }) => path.join(".") === field));
}
const missingProduct = contactSchema.safeParse({ ...base, intent: "product" });
assert.equal(missingProduct.success, false);
assert.equal(
  missingProduct.error.issues[0].message,
  "Escolha o produto que deseja conhecer.",
);

const grant = { connectorId: "mock", actionName: "read", readOnly: true };
const invocation = {
  connectorId: grant.connectorId,
  actionName: grant.actionName,
  arguments: { filter: { values: ["synthetic", null] } },
};
assert.deepEqual(invocationSchema.parse(invocation), invocation);
assert.equal(
  invocationSchema.safeParse({ ...invocation, arguments: [] }).success,
  false,
);
assert.equal(
  invocationSchema.safeParse({ ...invocation, account: "unexpected" }).success,
  false,
);
assert.deepEqual(grantsSchema.parse([grant]), [grant]);
assert.equal(
  grantsSchema.safeParse([{ ...grant, readOnly: false }]).success,
  false,
);
assert.deepEqual(sessionOptionsSchema.parse({}), {
  timeoutMs: 120000,
  maxConcurrent: 64,
});
assert.equal(sessionOptionsSchema.safeParse({ maxCalls: 1.5 }).success, false);
const driverResult = {
  jsonrpc: "2.0",
  id: "11111111-2222-3333-4444-555555555555",
  result: { content: [{ type: "text", text: "Synthetic result" }] },
};
assert.deepEqual(driverMessageSchema.parse(driverResult), driverResult);
assert.equal(
  driverMessageSchema.safeParse({ ...driverResult, result: [] }).success,
  false,
);

const message = formatContactMessage(base);
const link = new URL(whatsappUrl(message));
assert.equal(link.origin, "https://wa.me");
assert.equal(link.pathname, "/5511958846541");
assert.equal(link.searchParams.get("text"), message);
assert.ok(
  !message.includes("E-mail:") &&
    !message.includes("Empresa:") &&
    !message.includes("Produto:"),
);
assert.ok(
  formatContactMessage({ ...base, intent: "product", product: "med" }).includes(
    "*Produto:* NV Med",
  ),
);
assert.ok(
  !formatContactMessage({ ...base, product: "med" }).includes("*Produto:*"),
);
assert.ok(
  !formatContactMessage({
    ...base,
    intent: "product",
    product: "hub",
    context: "Contexto antigo",
  }).includes("Contexto antigo"),
);
assert.ok(
  formatContactMessage({
    ...base,
    email: "qa@example.test",
    company: "NV QA",
  }).includes("*E-mail:* qa@example.test\n*Empresa:* NV QA"),
);

const siteModule = pathToFileURL(resolve(temp, "site.mjs")).href;
const deploymentEnvironment = process.env.VERCEL_ENV;
delete process.env.NEXT_PUBLIC_SITE_URL;
process.env.VERCEL_ENV = "production";
assert.equal(
  (await import(`${siteModule}?production`)).siteOrigin,
  "https://www.nvcore.com.br",
);
process.env.VERCEL_ENV = "preview";
assert.equal((await import(`${siteModule}?preview`)).siteOrigin, undefined);
if (deploymentEnvironment === undefined) delete process.env.VERCEL_ENV;
else process.env.VERCEL_ENV = deploymentEnvironment;

process.env.NEXT_PUBLIC_SITE_URL = "https://nv.example.test";
const { pageMetadata, publicRoutes } = await import(siteModule);
assert.equal(
  pageMetadata("/products/med").alternates.canonical,
  "https://nv.example.test/products/med",
);
assert.equal(
  (await import(pathToFileURL(resolve(temp, "sitemap.mjs")).href)).default()
    .length,
  publicRoutes.length,
);
assert.equal(
  (await import(pathToFileURL(resolve(temp, "robots.mjs")).href)).default()
    .sitemap,
  "https://nv.example.test/sitemap.xml",
);

const origin = process.env.QA_ORIGIN ?? "http://127.0.0.1:5173";
const routes = publicRoutes;
const titles = new Set();
const descriptions = new Set();
for (const path of routes) {
  const r = await fetch(new URL(path, origin));
  assert.equal(r.status, 200, path);
  const html = await r.text(),
    title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  assert.ok(title, path + " title");
  assert.ok(!titles.has(title), "Unique title " + path);
  titles.add(title);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, path + " single h1");
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /property="og:title"/);
  const description = html.match(
    /<meta name="description" content="([^"]+)"/,
  )?.[1];
  assert.ok(
    description && !descriptions.has(description),
    path + " unique description",
  );
  descriptions.add(description);
  assert.doesNotMatch(html, /nv[ -]?lex|\/products\/lex/i);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /class="whatsapp-float"/);
  assert.match(html, /https:\/\/wa\.me\/5511958846541/);
}
assert.equal(
  (await fetch(new URL("/api/contact", origin), { method: "POST" })).status,
  404,
);
const legacy = await fetch(new URL("/products/lex", origin), {
  redirect: "manual",
});
assert.equal(legacy.status, 308);
assert.equal(
  new URL(legacy.headers.get("location"), origin).pathname,
  "/products",
);
assert.equal((await fetch(new URL("/robots.txt", origin))).status, 200);
assert.equal((await fetch(new URL("/sitemap.xml", origin))).status, 200);
assert.equal((await fetch(new URL("/unavailable-page", origin))).status, 404);

function luminance(hex) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
const contrast = (a, b) =>
  (Math.max(luminance(a), luminance(b)) + 0.05) /
  (Math.min(luminance(a), luminance(b)) + 0.05);
const pairs = [
  ["body", "#a1afc3", "#080e18"],
  ["text", "#f1f5fb", "#080e18"],
  ["Med", "#00c9b7", "#0c1a1d"],
  ["Light body", "#42536a", "#fffFFF"],
  ["Light link", "#20569d", "#fffFFF"],
  ["Light button", "#ffffff", "#173a6b"],
  ["button", "#111e32", "#c8ddff"],
  ["error", "#ffb5a5", "#080e18"],
  ["input border", "#6c7d97", "#0c1625"],
  ["WhatsApp icon", "#25d366", "#101c2c"],
  ["Hub UI", "#d8aa58", "#15181f"],
  ["Med UI", "#2dd4bf", "#101418"],
];
const ratios = pairs.map(([label, a, b]) => {
  const ratio = contrast(a, b);
  assert.ok(ratio >= (label === "input border" ? 3 : 4.5), label);
  return { label, ratio: Number(ratio.toFixed(2)) };
});
const brandIdentity = JSON.parse(readFileSync("lib/brand-identity.json", "utf8"));
for (const [key, brand] of Object.entries(brandIdentity.brands)) {
  const mark = readFileSync(`public/brand/${key}/symbol-light.svg`, "utf8");
  assert.ok(mark.includes(brandIdentity.monogram.leading));
  assert.ok(mark.includes(brandIdentity.monogram.accent));
  assert.ok(mark.includes(`fill="${brand.color}"`));
  assert.ok(contrast(brand.color, brandIdentity.navy) >= 3, brand.name);
}
const chunks = resolve(".next/static/chunks");
const sizes = readdirSync(chunks)
  .filter((n) => n.endsWith(".js") || n.endsWith(".css"))
  .map((name) => {
    const file = resolve(chunks, name);
    return {
      name,
      bytes: statSync(file).size,
      gzip: gzipSync(readFileSync(file)).length,
    };
  })
  .sort((a, b) => b.bytes - a.bytes);
const report = {
  date: new Date().toISOString().slice(0, 10),
  routes,
  contactCases: 15 + contactIssues.length,
  connectorSchemaCases: 9,
  metadataTests: 5,
  contrast: ratios,
  largestChunks: sizes.slice(0, 8),
};
writeFileSync(resolve(temp, "automated.json"), JSON.stringify(report, null, 2));
console.log(
  "PASS: contact and connector schemas; WhatsApp formatting; 8 public routes and legacy redirect; metadata, robots, sitemap, 404; contrast.",
);
console.log(JSON.stringify(report.largestChunks, null, 2));
