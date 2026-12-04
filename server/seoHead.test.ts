import { describe, expect, it } from "vitest";
import { applySeoHead, mergeSitemap } from "./seoHead";

const FIXTURE_HTML = `<!doctype html>
<html lang="en-AU">
  <head>
    <meta charset="UTF-8" />
    <title>Original Title</title>
    <meta name="description" content="Original description" />
    <link rel="canonical" href="https://example.com/" />
    <meta property="og:title" content="Original OG Title" />
    <meta property="og:description" content="Original OG description" />
    <meta property="og:url" content="https://example.com/" />
    <meta property="og:image" content="https://example.com/image.jpg" />
    <meta name="twitter:title" content="Original Twitter Title" />
    <meta name="twitter:description" content="Original Twitter description" />
    <meta name="twitter:image" content="https://example.com/image.jpg" />
  </head>
  <body></body>
</html>`;

describe("applySeoHead", () => {
  it("replaces title, description, canonical, og:url, og:title, twitter:title", () => {
    const head = {
      title: "New Title",
      description: "New description",
      canonical: "https://example.com/new",
      ogImage: null,
      schema: null,
    };
    const result = applySeoHead(FIXTURE_HTML, head);

    expect(result).toContain("<title>New Title</title>");
    expect(result).toContain('<meta name="description" content="New description" />');
    expect(result).toContain('<link rel="canonical" href="https://example.com/new" />');
    expect(result).toContain('<meta property="og:url" content="https://example.com/new" />');
    expect(result).toContain('<meta property="og:title" content="New Title" />');
    expect(result).toContain('<meta name="twitter:title" content="New Title" />');
  });

  it("escapes double quotes and angle brackets in values", () => {
    const head = {
      title: 'Title with "quotes" and <brackets>',
      description: 'Desc with "quotes" and <brackets>',
      canonical: "https://example.com/test",
      ogImage: null,
      schema: null,
    };
    const result = applySeoHead(FIXTURE_HTML, head);

    expect(result).toContain(
      '<title>Title with &quot;quotes&quot; and &lt;brackets&gt;</title>'
    );
    expect(result).toContain(
      '<meta name="description" content="Desc with &quot;quotes&quot; and &lt;brackets&gt;" />'
    );
  });

  it("adds page-schema script with </ escaped", () => {
    const head = {
      title: "Test",
      description: "Test",
      canonical: "https://example.com/test",
      ogImage: null,
      schema: '{"@context":"https://schema.org","@type":"WebPage","name":"Test</script>"}',
    };
    const result = applySeoHead(FIXTURE_HTML, head);

    expect(result).toContain('<script type="application/ld+json" id="page-schema">');
    expect(result).toContain("Test<\\/script>");
    expect(result).toContain("</script>\n</head>");
  });

  it("returns html unchanged for null head", () => {
    const result = applySeoHead(FIXTURE_HTML, null);
    expect(result).toBe(FIXTURE_HTML);
  });

  it("keeps template value for null description", () => {
    const head = {
      title: "New Title",
      description: null,
      canonical: "https://example.com/new",
      ogImage: null,
      schema: null,
    };
    const result = applySeoHead(FIXTURE_HTML, head);

    expect(result).toContain('<meta name="description" content="Original description" />');
    expect(result).toContain('<meta property="og:description" content="Original OG description" />');
    expect(result).toContain('<meta name="twitter:description" content="Original Twitter description" />');
  });

  it("keeps template value for null ogImage", () => {
    const head = {
      title: "New Title",
      description: "New description",
      canonical: "https://example.com/new",
      ogImage: null,
      schema: null,
    };
    const result = applySeoHead(FIXTURE_HTML, head);

    expect(result).toContain('<meta property="og:image" content="https://example.com/image.jpg" />');
    expect(result).toContain('<meta name="twitter:image" content="https://example.com/image.jpg" />');
  });
});

describe("mergeSitemap", () => {
  const STATIC_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://willowtreefunerals.com.au/</loc><lastmod>2024-01-01</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://willowtreefunerals.com.au/about</loc><lastmod>2024-01-01</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
</urlset>`;

  it("adds a missing post", () => {
    const posts = [{ slug: "new-post", updatedAt: "2024-06-15" }];
    const result = mergeSitemap(STATIC_SITEMAP, posts);

    expect(result).toContain(
      '<loc>https://willowtreefunerals.com.au/blog/new-post</loc>'
    );
    expect(result).toContain("<lastmod>2024-06-15</lastmod>");
    expect(result).toContain("<changefreq>monthly</changefreq>");
    expect(result).toContain("<priority>0.6</priority>");
  });

  it("does not duplicate a post already in the xml", () => {
    const posts = [{ slug: "about", updatedAt: "2024-06-15" }];
    const result = mergeSitemap(STATIC_SITEMAP, posts);

    const matches = result.match(/<loc>https:\/\/willowtreefunerals\.com\.au\/about<\/loc>/g);
    expect(matches?.length).toBe(1);
  });

  it("output still ends with </urlset>", () => {
    const posts = [{ slug: "new-post", updatedAt: "2024-06-15" }];
    const result = mergeSitemap(STATIC_SITEMAP, posts);

    expect(result.trimEnd().endsWith("</urlset>")).toBe(true);
  });

  it("escapes special characters in loc", () => {
    const posts = [{ slug: "post&test", updatedAt: "2024-06-15" }];
    const result = mergeSitemap(STATIC_SITEMAP, posts);

    expect(result).toContain(
      "<loc>https://willowtreefunerals.com.au/blog/post&amp;test</loc>"
    );
  });

  it("handles Date objects for updatedAt", () => {
    const posts = [{ slug: "date-post", updatedAt: new Date("2024-06-15T10:30:00Z") }];
    const result = mergeSitemap(STATIC_SITEMAP, posts);

    expect(result).toContain("<lastmod>2024-06-15</lastmod>");
  });
});
describe("applySeoHead with $ in values", () => {
  it("keeps dollar signs literally", () => {
    const html = '<html><head><title>x</title></head></html>';
    const out = applySeoHead(html, { title: "Costs: $600–$2,600 $& $'", description: null, canonical: null, ogImage: null, schema: null });
    expect(out).toContain("<title>Costs: $600–$2,600 $&amp; $'</title>");
  });
});
