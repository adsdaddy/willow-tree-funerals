import fs from "fs";
import path from "path";
import { blogPosts } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { BLOG_SEO_OVERRIDES } from "../shared/blogTopics";

export type SeoHead = {
  title: string;
  description: string | null;
  canonical: string | null;
  ogImage: string | null;
  schema: string | null;
};

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&apos;");
}

export function applySeoHead(html: string, head: SeoHead | null): string {
  if (!head) return html;

  let result = html;

  if (head.title) {
    result = result.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtmlText(head.title)}</title>`);
  }

  if (head.description !== null) {
    const escaped = escapeHtmlAttr(head.description);
    result = result.replace(/<meta name="description" content="[^"]*" \/>/, () => `<meta name="description" content="${escaped}" />`);
  }

  if (head.canonical !== null) {
    const escaped = escapeHtmlAttr(head.canonical);
    result = result.replace(/<link rel="canonical" href="[^"]*" \/>/, () => `<link rel="canonical" href="${escaped}" />`);
    result = result.replace(/<meta property="og:url" content="[^"]*" \/>/, () => `<meta property="og:url" content="${escaped}" />`);
  }

  if (head.title) {
    const escaped = escapeHtmlAttr(head.title);
    result = result.replace(/<meta property="og:title" content="[^"]*" \/>/, () => `<meta property="og:title" content="${escaped}" />`);
    result = result.replace(/<meta name="twitter:title" content="[^"]*" \/>/, () => `<meta name="twitter:title" content="${escaped}" />`);
  }

  if (head.description !== null) {
    const escaped = escapeHtmlAttr(head.description);
    result = result.replace(/<meta property="og:description" content="[^"]*" \/>/, () => `<meta property="og:description" content="${escaped}" />`);
    result = result.replace(/<meta name="twitter:description" content="[^"]*" \/>/, () => `<meta name="twitter:description" content="${escaped}" />`);
  }

  if (head.ogImage !== null) {
    const escaped = escapeHtmlAttr(head.ogImage);
    result = result.replace(/<meta property="og:image" content="[^"]*" \/>/, () => `<meta property="og:image" content="${escaped}" />`);
    result = result.replace(/<meta name="twitter:image" content="[^"]*" \/>/, () => `<meta name="twitter:image" content="${escaped}" />`);
  }

  if (head.schema !== null) {
    const escapedSchema = head.schema.replace(/<\//g, "<\\/");
    const scriptTag = `<script type="application/ld+json" id="page-schema">${escapedSchema}</script>`;
    result = result.replace("</head>", () => `${scriptTag}\n</head>`);
  }

  return result;
}

let seoHeadsCache: Record<string, SeoHead> = {};
let seoHeadsLoadLogged = false;

function loadSeoHeads(): Record<string, SeoHead> {
  if (Object.keys(seoHeadsCache).length > 0 || seoHeadsLoadLogged) return seoHeadsCache;

  const filePath = path.resolve(process.cwd(), "seed/seo-heads.json");
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    seoHeadsCache = JSON.parse(content);
  } catch {
    if (!seoHeadsLoadLogged) {
      console.warn("[seoHead] seed/seo-heads.json missing or invalid, using empty object");
      seoHeadsLoadLogged = true;
    }
    seoHeadsCache = {};
  }
  return seoHeadsCache;
}

function normalizePath(urlPath: string): string {
  let p = urlPath.split("?")[0].split("#")[0];
  if (p.length > 1 && p.endsWith("/")) {
    p = p.slice(0, -1);
  }
  return p;
}

export async function headFor(urlPath: string): Promise<SeoHead | null> {
  const normalized = normalizePath(urlPath);
  const seoHeads = loadSeoHeads();

  if (seoHeads[normalized]) {
    return seoHeads[normalized];
  }

  const blogMatch = normalized.match(/^\/blog\/(?:article\/)?(.+)$/);
  if (blogMatch) {
    const slug = blogMatch[1];
    try {
      const db = await getDb();
      if (!db) return null;
      const posts = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, slug))
        .limit(1);
      const post = posts[0];
      if (!post || post.isPublished !== 1) return null;

      let ogImage: string | null = null;
      if (post.imageUrl) {
        ogImage = post.imageUrl.startsWith("/")
          ? `https://willowtreefunerals.com.au${post.imageUrl}`
          : post.imageUrl;
      }

      return {
        title: BLOG_SEO_OVERRIDES[slug]?.title ?? `${post.title} | Willow Tree Funerals`,
        description: BLOG_SEO_OVERRIDES[slug]?.description ?? post.excerpt,
        canonical: `https://willowtreefunerals.com.au/blog/${slug}`,
        ogImage,
        schema: null,
      };
    } catch {
      return null;
    }
  }

  return null;
}

export function mergeSitemap(
  xml: string,
  posts: { slug: string; updatedAt: Date | string }[]
): string {
  const locPattern = /<loc>([^<]+)<\/loc>/g;
  const existingLocs = new Set<string>();
  let match;
  while ((match = locPattern.exec(xml)) !== null) {
    existingLocs.add(match[1]);
  }

  let result = xml;
  const urlsetEnd = result.lastIndexOf("</urlset>");
  if (urlsetEnd === -1) return result;

  const newUrls: string[] = [];
  for (const post of posts) {
    const loc = `https://willowtreefunerals.com.au/blog/${post.slug}`;
    if (existingLocs.has(loc)) continue;

    const updatedAt =
      (typeof post.updatedAt === "string" ? post.updatedAt : post.updatedAt.toISOString()).slice(0, 10);
    const escapedLoc = escapeXml(loc);
    newUrls.push(
      `  <url><loc>${escapedLoc}</loc><lastmod>${updatedAt}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`
    );
  }

  if (newUrls.length > 0) {
    result =
      result.slice(0, urlsetEnd) + "\n" + newUrls.join("\n") + "\n" + result.slice(urlsetEnd);
  }
  return result;
}

let sitemapCache: { xml: string; expires: number } | null = null;

export async function sitemapXml(staticXml: string): Promise<string> {
  const now = Date.now();
  if (sitemapCache && sitemapCache.expires > now) {
    return sitemapCache.xml;
  }

  try {
    const db = await getDb();
    if (!db) return staticXml;

    const posts = await db
      .select({ slug: blogPosts.slug, updatedAt: blogPosts.updatedAt })
      .from(blogPosts)
      .where(eq(blogPosts.isPublished, 1));

    const merged = mergeSitemap(staticXml, posts);
    sitemapCache = { xml: merged, expires: now + 10 * 60 * 1000 };
    return merged;
  } catch {
    return staticXml;
  }
}