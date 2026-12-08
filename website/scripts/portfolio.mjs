import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, rename, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";

const manifest = new URL("../lib/portfolio-projects.json", import.meta.url);
const publicDir = fileURLToPath(new URL("../public", import.meta.url));
const projects = JSON.parse(await readFile(manifest, "utf8"));
const screens = {
  desktop: { width: 1920, height: 1080 },
  mobile: { width: 390, height: 844 },
};
const categories = ["sites", "landing", "systems", "demos"];
const types = ["client", "product", "own-site", "demo"];
const isVisible = (project) =>
  project.active && project.approved && project.showOnPortfolio;

const {
  positionals: [command, argument, ...urls],
  values: options,
} = parseArgs({
  allowPositionals: true,
  options: {
    all: { type: "boolean" },
    from: { type: "string" },
    ready: { type: "string" },
    dismiss: { type: "string" },
    "demo-data": { type: "boolean" },
    "storage-state": { type: "string" },
    "mobile-focus": { type: "string" },
  },
});

function httpUrl(value) {
  const url = new URL(value);
  assert.ok(
    ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password,
    "Informe uma URL HTTP ou HTTPS sem credenciais.",
  );
  return url;
}

function publicAsset(path) {
  assert.match(path, /^\/(?:brand|projects)\/[a-z0-9/_-]+\.(?:svg|png|webp)$/i);
  const result = resolve(publicDir, path.slice(1));
  assert.ok(
    result.startsWith(publicDir + (publicDir.endsWith(sep) ? "" : sep)),
  );
  return result;
}

async function validate() {
  const seen = new Set();
  for (const project of projects) {
    assert.match(project.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!seen.has(project.slug), `Slug duplicado: ${project.slug}`);
    seen.add(project.slug);
    assert.ok(
      categories.includes(project.category),
      `Categoria inválida: ${project.slug}`,
    );
    assert.ok(
      types.includes(project.projectType),
      `Tipo inválido: ${project.slug}`,
    );
    assert.ok(
      Number.isSafeInteger(project.displayOrder),
      `Ordem inválida: ${project.slug}`,
    );
    for (const field of [
      "active",
      "approved",
      "showOnHomepage",
      "showOnPortfolio",
    ]) {
      assert.equal(
        typeof project[field],
        "boolean",
        `${project.slug}: ${field}`,
      );
    }
    if (project.showOnHomepage) {
      assert.ok(
        project.showOnPortfolio && project.projectType === "client",
        `${project.slug}: a faixa requer um projeto de cliente com destino no portfólio.`,
      );
    }
    if (!isVisible(project)) continue;
    for (const field of ["name", "brandName", "description", "logo"]) {
      assert.ok(project[field]?.trim(), `${project.slug}: falta ${field}`);
    }
    assert.ok(
      Array.isArray(project.features) &&
        project.features.every(
          (feature) => typeof feature === "string" && feature.trim(),
        ),
    );
    if (project.productionUrl) httpUrl(project.productionUrl);
    if (project.href)
      assert.match(
        project.href,
        /^\/(?!\/)/,
        `${project.slug}: href deve ser uma rota local.`,
      );
    for (const logo of [
      project.logo,
      project.logoMonochrome,
      project.logoOnDark,
    ].filter(Boolean)) {
      await readFile(publicAsset(logo));
    }
    if (project.screenshots) {
      for (const [device, viewport] of Object.entries(screens)) {
        const image = project.screenshots[device];
        assert.ok(
          image.alt?.trim(),
          `${project.slug}: falta texto alternativo de ${device}.`,
        );
        const { width, height, format } = await sharp(
          publicAsset(image.src),
        ).metadata();
        assert.deepEqual(
          { width, height, format },
          { ...viewport, format: "webp" },
        );
      }
    } else {
      assert.ok(
        project.projectType === "product" &&
          ["hub", "med"].includes(project.productScene),
        `${project.slug}: falta o par de capturas reais.`,
      );
    }
  }
  console.log(
    `Cadastro e arquivos validados (${projects.filter(isVisible).length} projetos visíveis).`,
  );
}

async function getVercelToken() {
  if (process.env.VERCEL_TOKEN) return process.env.VERCEL_TOKEN;
  const directory =
    process.platform === "win32"
      ? join(process.env.APPDATA ?? homedir(), "com.vercel.cli", "Data")
      : process.platform === "darwin"
        ? join(homedir(), "Library", "Application Support", "com.vercel.cli")
        : join(
            process.env.XDG_DATA_HOME ?? join(homedir(), ".local", "share"),
            "com.vercel.cli",
          );
  for (const path of [
    join(directory, "auth.json"),
    join(homedir(), ".vercel", "auth.json"),
  ]) {
    try {
      const { token } = JSON.parse(await readFile(path, "utf8"));
      if (token) return token;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  throw new Error(
    "Autentique a Vercel CLI ou forneça VERCEL_TOKEN no ambiente.",
  );
}

async function discover() {
  const token = await getVercelToken();
  async function allPages(path, key, teamId) {
    const url = new URL(path, "https://api.vercel.com");
    url.searchParams.set("limit", "100");
    if (teamId) url.searchParams.set("teamId", teamId);
    const rows = [];
    do {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok)
        throw new Error(
          `Vercel HTTP ${response.status} em ${path}. Confira a sessão da CLI e o acesso a esse escopo.`,
        );
      const payload = await response.json();
      rows.push(...payload[key]);
      if (!payload.pagination?.next) break;
      url.searchParams.set("until", payload.pagination.next);
    } while (true);
    return rows;
  }

  const host = (value) =>
    value ? httpUrl(value).hostname.replace(/^www\./, "") : "";
  const scopes = [
    { slug: "pessoal" },
    ...(await allPages("/v2/teams", "teams")),
  ];
  const inventory = [];
  for (const scope of scopes) {
    try {
      const scoped = await allPages("/v10/projects", "projects", scope.id);
      for (const project of scoped) {
        const domains = (
          await allPages(
            `/v9/projects/${project.id}/domains`,
            "domains",
            scope.id,
          )
        ).map(({ name, gitBranch, redirect, verified }) => ({
          name,
          gitBranch,
          redirect,
          verified,
        }));
        const deployment = project.targets?.production;
        const matched = projects.find(
          (item) =>
            item.slug === project.name ||
            domains.some(
              ({ name }) =>
                name.replace(/^www\./, "") === host(item.productionUrl),
            ),
        );
        inventory.push({
          scope: scope.slug,
          name: project.name,
          domains,
          production: deployment
            ? {
                url: deployment.url,
                state: deployment.readyState,
                createdAt: deployment.createdAt,
              }
            : null,
          repository: project.link?.repo,
          portfolioMatch: matched?.slug ?? null,
        });
      }
    } catch (error) {
      console.error(`${scope.slug}: ${error.message}`);
      process.exitCode = 1;
    }
  }
  console.log(JSON.stringify(inventory, null, 2));
}

async function check(addresses) {
  assert.ok(addresses.length, "Informe uma URL ou cadastre URLs de produção.");
  for (const address of addresses) {
    const url = httpUrl(address);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      await response.body?.cancel();
      if (!response.ok) process.exitCode = 1;
      console.log(
        JSON.stringify({
          url: url.href,
          status: response.status,
          final: response.url,
        }),
      );
    } catch {
      process.exitCode = 1;
      console.log(
        JSON.stringify({
          url: url.href,
          error: "Falha de conexão ou tempo limite",
        }),
      );
    }
  }
}

async function capture() {
  assert.ok(
    Boolean(argument) !== Boolean(options.all),
    "Informe um slug ou --all.",
  );
  assert.ok(
    !options.all ||
      (!options.from &&
        !options["demo-data"] &&
        !options["storage-state"] &&
        !options["mobile-focus"] &&
        !options.ready &&
        !options.dismiss),
    "Use URL e seletores de captura somente com um slug.",
  );
  const eligible = projects.filter((p) => p.approved && p.screenshots);
  const selected = options.all
    ? eligible.filter(
        (p) => isVisible(p) && p.productionUrl && p.projectType !== "product",
      )
    : eligible.filter((p) => p.slug === argument);
  assert.ok(
    selected.length,
    "Nenhum projeto aprovado com caminhos de captura cadastrados.",
  );
  const modulePath = process.env.PLAYWRIGHT_MODULE;
  const specifier =
    modulePath && isAbsolute(modulePath)
      ? pathToFileURL(modulePath).href
      : modulePath || "playwright";
  const { chromium } = await import(specifier);
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  });
  try {
    for (const project of selected) {
      const address = httpUrl(options.from ?? project.productionUrl);
      const localDemo =
        options["demo-data"] &&
        ["localhost", "127.0.0.1", "[::1]"].includes(address.hostname);
      assert.ok(
        !options["storage-state"] ||
          (localDemo && project.projectType === "product"),
        "Use --storage-state somente com dados sintéticos de um produto local.",
      );
      if (project.projectType === "product") {
        assert.ok(
          options.from && options["demo-data"],
          "Use uma URL demonstrativa confirmada e --demo-data para produtos.",
        );
      }
      const buffers = [];
      for (const [device, viewport] of Object.entries(screens)) {
        const mobile = device === "mobile";
        const context = await browser.newContext({
          viewport,
          deviceScaleFactor: 1,
          isMobile: mobile,
          hasTouch: mobile,
          locale: "pt-BR",
          storageState: options["storage-state"],
        });
        try {
          if (localDemo) {
            await context.route("**/*", (route) =>
              new URL(route.request().url()).origin === address.origin
                ? route.continue()
                : route.abort(),
            );
          }
          const page = await context.newPage();
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          const response = await page.goto(address.href, {
            waitUntil: "load",
            timeout: 25000,
          });
          assert.ok(
            response?.ok(),
            `Falha ao carregar ${project.slug} (${response?.status()}).`,
          );
          const dismiss = page.getByRole("button", {
            name: /^(rejeitar|recusar|somente essenciais|apenas necessários|continuar sem aceitar)( cookies)?$/i,
          });
          if (options.dismiss) await page.locator(options.dismiss).click();
          else if (await dismiss.first().isVisible())
            await dismiss.first().click();
          await page
            .locator(options.ready ?? "h1")
            .filter({ visible: true })
            .first()
            .waitFor({ state: "visible", timeout: 12000 });
          if (mobile && options["mobile-focus"]) {
            await page
              .locator(options["mobile-focus"])
              .filter({ visible: true })
              .first()
              .scrollIntoViewIfNeeded({ timeout: 12000 });
          }
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              Array.from(document.images)
                .filter((image) => {
                  const box = image.getBoundingClientRect();
                  return (
                    box.width &&
                    box.height &&
                    box.top < innerHeight &&
                    box.bottom > 0
                  );
                })
                .map((image) => image.decode()),
            );
          });
          await page.waitForTimeout(1400);
          assert.equal(
            errors.length,
            0,
            `A página apresentou erros JavaScript na captura de ${device}.`,
          );
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            `Overflow horizontal na captura de ${device}.`,
          );
          const screenshot = await page.screenshot({
            animations: "disabled",
            style: localDemo
              ? "nextjs-portal { display: none !important; }"
              : undefined,
          });
          const image = await sharp(screenshot)
            .webp({ quality: 85, effort: 5 })
            .toBuffer();
          buffers.push({
            file: publicAsset(project.screenshots[device].src),
            image,
          });
        } finally {
          await context.close();
        }
      }

      const staged = buffers.map(({ file, image }) => ({
        file,
        image,
        temp: `${file}.${process.pid}.tmp`,
      }));
      try {
        for (const { file, temp, image } of staged) {
          await mkdir(dirname(file), { recursive: true });
          await writeFile(temp, image, { flag: "wx" });
        }
        for (const { file, temp } of staged) await rename(temp, file);
      } finally {
        await Promise.allSettled(staged.map(({ temp }) => unlink(temp)));
      }
      project.lastCaptureAt = new Date().toISOString().slice(0, 10);
      await writeFile(manifest, JSON.stringify(projects, null, 2) + "\n");
      console.log(`Capturas WebP atualizadas: ${project.slug}.`);
    }
  } finally {
    await browser.close();
  }
}

function draft() {
  assert.match(argument ?? "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(
    !projects.some(({ slug }) => slug === argument),
    "O slug já está no catálogo.",
  );
  const productionUrl = urls[0] ? httpUrl(urls[0]).href : "";
  console.log(
    JSON.stringify(
      {
        slug: argument,
        name: "",
        brandName: "",
        category: "sites",
        description: "",
        productionUrl,
        logo: `/projects/${argument}/logo.svg`,
        screenshots: {
          desktop: { src: `/projects/${argument}/desktop.webp`, alt: "" },
          mobile: { src: `/projects/${argument}/mobile.webp`, alt: "" },
        },
        features: [],
        projectType: "client",
        displayOrder:
          Math.max(0, ...projects.map(({ displayOrder }) => displayOrder)) + 10,
        active: false,
        approved: false,
        showOnHomepage: false,
        showOnPortfolio: false,
      },
      null,
      2,
    ),
  );
}

async function optimize() {
  assert.ok(
    argument && urls.length === 1,
    "Informe o arquivo de origem e o caminho WebP em /projects.",
  );
  assert.match(urls[0], /^\/projects\/.*\.webp$/i);
  const destination = publicAsset(urls[0]);
  const source = resolve(argument);
  assert.notEqual(
    source,
    destination,
    "A origem e o destino devem ser arquivos diferentes.",
  );
  const image = await sharp(source)
    .rotate()
    .webp({ quality: 85, effort: 5 })
    .toBuffer();
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, image, { flag: "wx" });
}

try {
  switch (command) {
    case "validate":
      await validate();
      break;
    case "discover":
      await discover();
      break;
    case "check":
      await check(
        argument
          ? [argument, ...urls]
          : projects.flatMap((p) => p.productionUrl || []),
      );
      break;
    case "capture":
      await capture();
      break;
    case "draft":
      draft();
      break;
    case "optimize":
      await optimize();
      break;
    default:
      throw new Error(
        "Use validate, discover, check, capture, draft ou optimize.",
      );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
