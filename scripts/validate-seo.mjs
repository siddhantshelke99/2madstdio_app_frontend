#!/usr/bin/env node
/**
 * Automated SEO validation against Angular prerendered output (`dist/2nomads/browser`).
 * Checks robots.txt, sitemap.xml, canonical tags, unique titles/descriptions,
 * single H1 per route, Open Graph/Twitter meta tags, JSON-LD parsing, image alts,
 * and /admin prerender exclusion.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const BROWSER_DIST = path.join(FRONTEND_DIR, 'dist', '2nomads', 'browser');

const SITE_ORIGIN = 'https://2nomadstudio.com';

const EXPECTED_SITEMAP_ROUTES = [
  '/',
  '/studio',
  '/build-your-studio',
  '/register',
  '/gallery',
  '/contact',
  '/careers',
  '/privacy-policy',
];

const ALL_PUBLIC_PRERENDER_ROUTES = [
  ...EXPECTED_SITEMAP_ROUTES,
  '/academy',
];

const errors = [];
const warnings = [];
const reportRows = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function getAllMatches(regex, str) {
  const results = [];
  let match;
  while ((match = regex.exec(str)) !== null) {
    results.push(match);
  }
  return results;
}

function extractAttr(tagHtml, attrName) {
  const regex = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = tagHtml.match(regex);
  return m ? (m[1] ?? m[2] ?? '') : null;
}

function routeToHtmlPath(route) {
  if (route === '/') return path.join(BROWSER_DIST, 'index.html');
  return path.join(BROWSER_DIST, route.replace(/^\/+/, ''), 'index.html');
}

function checkRobotsTxt() {
  const robotsPath = path.join(BROWSER_DIST, 'robots.txt');
  if (!fs.existsSync(robotsPath)) {
    fail('Missing dist/2nomads/browser/robots.txt');
    return;
  }
  const content = fs.readFileSync(robotsPath, 'utf8');
  if (!/Allow:\s*\//i.test(content)) fail('robots.txt missing Allow: /');
  if (!/Disallow:\s*\/admin\//i.test(content)) fail('robots.txt missing Disallow: /admin/');
  if (!/Sitemap:\s*https:\/\/2nomadstudio\.com\/sitemap\.xml/i.test(content)) {
    fail('robots.txt missing exact Sitemap: https://2nomadstudio.com/sitemap.xml');
  }
  if (/Disallow:\s*\/?\s*(\*\.js|\*\.css|media|images|fonts)/i.test(content)) {
    fail('robots.txt accidentally blocks static JS/CSS/media/font resources');
  }
}

function checkSitemapXml() {
  const sitemapPath = path.join(BROWSER_DIST, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    fail('Missing dist/2nomads/browser/sitemap.xml');
    return;
  }
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  if (!xml.includes('<urlset') || !xml.includes('</urlset>')) {
    fail('sitemap.xml is not a valid XML urlset');
  }
  const locs = getAllMatches(/<loc>\s*([^<]+?)\s*<\/loc>/gi, xml).map((m) => m[1].trim());
  for (const route of EXPECTED_SITEMAP_ROUTES) {
    const expectedUrl = route === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
    if (!locs.includes(expectedUrl)) {
      fail(`sitemap.xml missing expected canonical URL: ${expectedUrl}`);
    }
  }
  for (const loc of locs) {
    if (!loc.startsWith(`${SITE_ORIGIN}/`)) fail(`Invalid non-production sitemap URL: ${loc}`);
    if (loc.includes('/admin') || loc.endsWith('/academy')) {
      fail(`sitemap.xml must exclude admin/duplicate route: ${loc}`);
    }
  }
}

function checkAdminNotPrerendered() {
  const adminDir = path.join(BROWSER_DIST, 'admin');
  if (fs.existsSync(adminDir)) {
    fail('Found prerendered admin directory inside dist/2nomads/browser/admin (expected RenderMode.Client only)');
  }
}

function checkPrerenderedRoutes() {
  const seenTitles = new Map();
  const seenDescriptions = new Map();

  for (const route of ALL_PUBLIC_PRERENDER_ROUTES) {
    const htmlPath = routeToHtmlPath(route);
    if (!fs.existsSync(htmlPath)) {
      fail(`Missing prerendered HTML for route ${route}: ${htmlPath}`);
      continue;
    }

    const html = fs.readFileSync(htmlPath, 'utf8');
    if (/http:\/\/localhost[:/]/i.test(html)) {
      fail(`Found localhost URL in prerendered HTML for ${route}`);
    }

    // 1. Title
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? stripTags(titleMatch[1]) : '';
    if (!title) {
      fail(`${route}: missing or empty <title>`);
    } else if (EXPECTED_SITEMAP_ROUTES.includes(route)) {
      if (seenTitles.has(title)) {
        fail(`${route}: duplicate <title> also used by ${seenTitles.get(title)} ("${title}")`);
      }
      seenTitles.set(title, route);
    }

    // 2. Meta tags
    const metaTags = getAllMatches(/<meta\b[^>]*>/gi, html).map((m) => m[0]);
    const findMetaByName = (name) => {
      const found = metaTags.filter(
        (tag) => (extractAttr(tag, 'name') || '').toLowerCase() === name.toLowerCase()
      );
      return found.map((tag) => extractAttr(tag, 'content') ?? '');
    };
    const findMetaByProp = (prop) => {
      const found = metaTags.filter(
        (tag) => (extractAttr(tag, 'property') || '').toLowerCase() === prop.toLowerCase()
      );
      return found.map((tag) => extractAttr(tag, 'content') ?? '');
    };

    const descriptions = findMetaByName('description');
    const description = descriptions[descriptions.length - 1] || '';
    if (descriptions.length !== 1 || description.length < 40 || description.length > 160) {
      fail(`${route}: expected 1 concise meta description (40-160 chars), found ${descriptions.length} (len=${description.length})`);
    } else if (EXPECTED_SITEMAP_ROUTES.includes(route)) {
      if (seenDescriptions.has(description)) {
        fail(`${route}: duplicate meta description also used by ${seenDescriptions.get(description)}`);
      }
      seenDescriptions.set(description, route);
    }

    const robots = findMetaByName('robots');
    if (!robots.length || !robots.some((r) => r.includes('index'))) {
      fail(`${route}: missing indexable robots meta directive`);
    }

    // 3. Canonical link
    const linkTags = getAllMatches(/<link\b[^>]*>/gi, html).map((m) => m[0]);
    const canonicals = linkTags.filter(
      (tag) => (extractAttr(tag, 'rel') || '').toLowerCase() === 'canonical'
    );
    const expectedCanonical =
      route === '/' || route === '/academy' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
    if (canonicals.length !== 1) {
      fail(`${route}: expected exact 1 canonical link, found ${canonicals.length}`);
    } else {
      const href = extractAttr(canonicals[0], 'href');
      if (href !== expectedCanonical) {
        fail(`${route}: canonical href="${href}" does not match expected "${expectedCanonical}"`);
      }
    }

    // 4. Open Graph & Twitter Card
    for (const ogProp of ['og:type', 'og:title', 'og:description', 'og:url', 'og:image']) {
      const vals = findMetaByProp(ogProp);
      if (!vals.length || !vals[0]) {
        fail(`${route}: missing ${ogProp}`);
      }
    }
    const ogTitle = stripTags(findMetaByProp('og:title')[0] || '');
    if (title && ogTitle && title !== ogTitle) {
      fail(`${route}: <title> ("${title}") !== og:title ("${ogTitle}")`);
    }
    const twCard = findMetaByName('twitter:card');
    if (!twCard.length || !twCard[0]) fail(`${route}: missing twitter:card`);

    // 5. Headings
    const h1Matches = getAllMatches(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, html);
    const h1Texts = h1Matches.map((m) => stripTags(m[1])).filter(Boolean);
    if (h1Texts.length !== 1) {
      fail(`${route}: expected exactly 1 non-empty <h1>, found ${h1Texts.length} (${JSON.stringify(h1Texts)})`);
    }

    // Check heading order jumps (> +1 jump e.g. h1 -> h3 without h2)
    const headingLevels = getAllMatches(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/gi, html).map((m) =>
      Number(m[1])
    );
    for (let i = 1; i < headingLevels.length; i += 1) {
      if (headingLevels[i] - headingLevels[i - 1] > 1) {
        fail(`${route}: heading hierarchy jump h${headingLevels[i - 1]} -> h${headingLevels[i]}`);
        break;
      }
    }

    // 6. JSON-LD
    const jsonLdMatches = getAllMatches(
      /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
      html
    );
    if (jsonLdMatches.length !== 1) {
      fail(`${route}: expected 1 JSON-LD script block, found ${jsonLdMatches.length}`);
    } else {
      try {
        const parsed = JSON.parse(jsonLdMatches[0][1].trim());
        if (parsed['@context'] !== 'https://schema.org' || !Array.isArray(parsed['@graph'])) {
          fail(`${route}: JSON-LD missing @context or @graph array`);
        }
      } catch (err) {
        fail(`${route}: invalid JSON-LD syntax: ${err.message}`);
      }
    }

    // 7. Images check (skip SVG data/hidden or empty lightbox before interaction? Ensure no empty src="" on img)
    const imgTags = getAllMatches(/<img\b[^>]*>/gi, html).map((m) => m[0]);
    for (const img of imgTags) {
      const src = extractAttr(img, 'src');
      const alt = extractAttr(img, 'alt');
      if (src === '') {
        fail(`${route}: found <img> with empty src="" attribute: ${img}`);
      }
      if (alt === null) {
        fail(`${route}: found <img> missing alt attribute: ${img}`);
      }
      if (src && /^(images|media)\//.test(src)) {
        fail(`${route}: found relative asset src missing leading '/': ${src}`);
      }
    }

    reportRows.push({
      route,
      titleLength: title.length,
      descriptionLength: description.length,
      canonical: canonicals[0] ? extractAttr(canonicals[0], 'href') : 'missing',
      h1: h1Texts[0] || 'MISSING',
      jsonLdCount: jsonLdMatches.length,
      imgCount: imgTags.length,
    });
  }
}

function main() {
  if (!fs.existsSync(BROWSER_DIST)) {
    console.error(`Browser build output not found at ${BROWSER_DIST}. Run "npm run build" first.`);
    process.exit(1);
  }

  checkRobotsTxt();
  checkSitemapXml();
  checkAdminNotPrerendered();
  checkPrerenderedRoutes();

  console.log('\n=== 2NOMADS SEO Validation Summary ===');
  console.table(reportRows);

  if (warnings.length) {
    console.log('\nWarnings:');
    for (const w of warnings) console.warn(`  - [WARN] ${w}`);
  }

  if (errors.length) {
    console.error('\nFailures:');
    for (const e of errors) console.error(`  - [FAIL] ${e}`);
    process.exit(1);
  }

  console.log(`\nPASSED: All ${ALL_PUBLIC_PRERENDER_ROUTES.length} prerendered public routes, robots.txt, sitemap.xml, and admin exclusion checks succeeded.\n`);
}

main();
