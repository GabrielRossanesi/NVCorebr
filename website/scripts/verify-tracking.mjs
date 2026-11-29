import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

// Exercise the shipped TypeScript and bootstrap, without contacting Google or
// transmitting test form data. No extra test dependency is required.
function load(file, globals = {}, requireModule = () => {}) {
  const exports = {};
  const context = vm.createContext({
    exports,
    require: requireModule,
    ...globals,
  });
  vm.runInContext(
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    context,
  );
  return { exports, context };
}
const window = {
  location: new URL(
    "https://nvcore.com.br/solutions?email=private%40example.test&utm_source=qa&gclid=qa#private",
  ),
};
const tracking = load("lib/tracking.ts", { window }).exports;
for (const event of tracking.trackingEvents)
  tracking.pushTrackingEvent(event, {
    service_name: "Web",
    button_location: "hero",
    contact_method: "form",
    name: "PRIVATE NAME",
    email: "private@example.test",
    phone: "11999999999",
    cpf: "12345678900",
    message: "PRIVATE MESSAGE",
    href: "https://wa.me/?text=PRIVATE",
  });
assert.equal(window.dataLayer.length, 9);
assert.deepEqual(
  Object.keys(window.dataLayer[0]).sort(),
  [
    "event",
    "page_path",
    "page_title",
    "page_location",
    "service_name",
    "button_location",
    "contact_method",
  ].sort(),
);
assert.equal(window.dataLayer[0].page_path, "/solutions");
assert.equal(
  window.dataLayer[0].page_location,
  "https://nvcore.com.br/solutions",
);
assert.doesNotMatch(
  JSON.stringify(window.dataLayer),
  /PRIVATE|private|11999999999|12345678900|utm_source|gclid/,
);
tracking.pushTrackingEvent("unknown");
assert.equal(window.dataLayer.length, 9);
tracking.pushTrackingEvent("cta_click", {
  service_name: "private@example.test",
  button_location: "PRIVATE",
  contact_method: "11999999999",
});
assert.equal(window.dataLayer.at(-1).service_name, "NV Solutions");
assert.equal(window.dataLayer.at(-1).button_location, null);
assert.equal(window.dataLayer.at(-1).contact_method, null);
window.location = new URL(
  "https://nvcore.com.br/private@example.test?name=PRIVATE",
);
tracking.pushTrackingEvent("nv_page_view");
assert.equal(window.dataLayer.at(-1).page_path, "/404");
assert.doesNotMatch(JSON.stringify(window.dataLayer.at(-1)), /private|PRIVATE/);
assert.equal(tracking.serviceForPath("/__proto__"), undefined);
assert.equal(tracking.serviceForPath("toString"), undefined);
assert.equal(tracking.serviceForIntent("product", "med"), "NV Med");
assert.equal(tracking.serviceForIntent("software"), "Software");
assert.equal(tracking.serviceForIntent("toString"), undefined);
assert.doesNotThrow(() =>
  load("lib/tracking.ts").exports.pushTrackingEvent("cta_click"),
);
const saved = window.dataLayer;
window.dataLayer = {
  push() {
    throw new Error("Vendor failure");
  },
};
assert.doesNotThrow(() => tracking.pushTrackingEvent("contact_click"));
window.dataLayer = saved;

const local = [];
window.dispatchEvent = (event) => local.push(event.detail);
class CustomEvent {
  constructor(type, options) {
    this.type = type;
    this.detail = options.detail;
  }
}
const analytics = load(
  "lib/analytics.ts",
  { window, CustomEvent },
  () => tracking,
).exports;
const before = window.dataLayer.length;
analytics.track("navigation", { path: "/solutions" });
analytics.track("product_view", { product: "med" });
assert.equal(window.dataLayer.length, before);
analytics.track("whatsapp_open", {
  source: "contact_form",
  intent: "product",
  product: "med",
});
assert.equal(window.dataLayer.length, before + 1);
assert.equal(window.dataLayer.at(-1).event, "whatsapp_click");
assert.equal(window.dataLayer.at(-1).service_name, "NV Med");
assert.equal(window.dataLayer.at(-1).button_location, "contact_form");
assert.equal(local.at(-1).event, "whatsapp_open");

const { googleTagHead } = load("lib/google-tag.ts").exports;
const snippet = `<!-- Google tag -->
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MNR39F27"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>`;
assert.ok(googleTagHead.includes(snippet));
assert.ok(
  googleTagHead.indexOf("'consent', 'default'") < googleTagHead.indexOf("src="),
);
assert.equal((googleTagHead.match(/src=/g) ?? []).length, 1);
const bootstrap = { window: null, Date };
bootstrap.window = bootstrap;
const context = vm.createContext(bootstrap);
for (const script of googleTagHead.matchAll(/<script>([\s\S]*?)<\/script>/g))
  vm.runInContext(script[1], context);
assert.equal(context.dataLayer[1][0], "js");
assert.equal(context.dataLayer[0][0], "consent");
assert.equal(context.dataLayer[0][1], "default");
assert.equal(context.dataLayer[0][2].ad_user_data, "denied");
assert.equal(context.dataLayer[0][2].ad_personalization, "denied");
assert.equal(context.dataLayer[0][2].ad_storage, "denied");
assert.equal(context.dataLayer[0][2].analytics_storage, "denied");
assert.equal(context.dataLayer[2].event, "gtm.js");

const origin = process.env.QA_ORIGIN ?? "http://127.0.0.1:5175";
for (const route of [
  "/",
  "/solutions",
  "/products",
  "/products/hub",
  "/products/med",
  "/products/lex",
  "/about",
  "/projects",
  "/contact",
]) {
  const response = await fetch(new URL(route, origin));
  assert.equal(response.status, 200);
  const html = await response.text();
  const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
  assert.ok(head?.includes(snippet), `${route}: supplied snippet in head`);
  assert.equal(
    (
      html.match(
        /<script async(?:="")? src="https:\/\/www.googletagmanager.com\/gtm.js\?id=GTM-MNR39F27"/g,
      ) ?? []
    ).length,
    1,
    `${route}: one loader`,
  );
  assert.equal((head.match(/event: 'gtm.js'/g) ?? []).length, 1);
  assert.ok(
    head.indexOf("<!-- Google tag -->") < head.indexOf("<title>"),
    `${route}: tag before metadata title`,
  );
}
console.log(
  "PASS: tracking privacy allowlist, event bridge, SSR safety, vendor failure, exact snippet, consent defaults, one loader on all 9 routes.",
);
