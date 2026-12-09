// Renders every page of a running copy of the site in a headless browser and saves the SEO head
// each page sets client-side (title, description, canonical, og:image, page JSON-LD) to
// seed/seo-heads.json, which the server puts into the HTML so crawlers see it without JS.
// Run after changing page titles/descriptions:  npx -p playwright node scripts/gen-seo-heads.mjs [baseUrl]
// shortcut: static pages are snapshotted, not derived at build time; rerun this when a page's SEOHead changes.
import { chromium } from "playwright";
import { writeFileSync } from "fs";

const base = (process.argv[2] || "https://willowtreefunerals.com.au").replace(/\/$/, "");
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = new Set([...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/"));
for (let n = 1; ; n++) {
  const q = encodeURIComponent(JSON.stringify({ json: { page: n, limit: 100 } }));
  const data = (await (await fetch(`${base}/api/trpc/blog.getAll?input=${q}`)).json())?.result?.data?.json;
  for (const p of data?.posts ?? []) paths.add(`/blog/${p.slug}`);
  if (!data || n >= data.totalPages) break;
}

const browser = await chromium.launch();
const page = await browser.newPage();
const out = {};
for (const path of [...paths].sort()) {
  await page.goto(base + path, { waitUntil: "load" });
  // wait until the page has set its own canonical (the template's is the homepage)
  await page.waitForFunction((p) => p === "/" || !document.querySelector('link[rel="canonical"]')?.href.endsWith(".com.au/"), path, { timeout: 15000 })
    .catch(() => console.log("WARN no page canonical:", path));
  await page.waitForTimeout(300);
  out[path] = await page.evaluate(() => {
    const meta = (sel) => document.querySelector(sel)?.getAttribute("content") ?? null;
    return {
      title: document.title,
      description: meta('meta[name="description"]'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
      ogImage: meta('meta[property="og:image"]'),
      // JSON-LD SEOHead adds for the page (index.html keeps its own site-wide block)
      schema: document.getElementById("page-schema")?.textContent ?? null,
    };
  });
  console.log(path, "|", out[path].title);
}
await browser.close();
writeFileSync(new URL("../seed/seo-heads.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`saved ${Object.keys(out).length} pages`);
