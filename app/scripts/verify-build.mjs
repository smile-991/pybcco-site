import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");
const APP_FILE = path.join(ROOT, "src", "App.tsx");
const VIDEOS_FILE = path.join(ROOT, "src", "data", "videos.json");
const VIDEOS_LIBRARY_FILE = path.join(ROOT, "src", "sections", "VideosLibraryPage.tsx");
const SITE_URL = "https://pybcco.com";

const errors = [];
const warnings = [];

function error(message) {
  errors.push(message);
}

function warning(message) {
  warnings.push(message);
}

function walk(dir, predicate = () => true) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(fullPath, predicate));
    else if (predicate(fullPath)) files.push(fullPath);
  }
  return files;
}

function read(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function extractAppRoutes() {
  const source = read(APP_FILE);
  return [...source.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]);
}

function routeFile(routePath) {
  if (routePath === "/") return path.join(DIST_DIR, "index.html");
  return path.join(DIST_DIR, routePath.replace(/^\//, ""), "index.html");
}

function extractAssets(html) {
  const results = new Set();
  for (const match of html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)) {
    results.add(match[1]);
  }
  return [...results];
}

if (!fs.existsSync(DIST_DIR)) error("dist directory does not exist");
if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) error("dist/index.html is missing");
if (!fs.existsSync(path.join(DIST_DIR, "404.html"))) error("dist/404.html is missing");
if (!fs.existsSync(path.join(DIST_DIR, "portal-project-details.html"))) {
  error("dist/portal-project-details.html is missing");
}

const redirectsPath = path.join(DIST_DIR, "_redirects");
if (!fs.existsSync(redirectsPath)) {
  error("dist/_redirects is missing");
} else {
  const redirects = read(redirectsPath);
  if (/^\/\*\s+\/index\.html\s+200\s*$/m.test(redirects)) {
    error("Catch-all SPA rewrite is still present: /* /index.html 200");
  }
}

const staticRoutes = extractAppRoutes().filter(
  (routePath) => routePath !== "*" && !routePath.includes(":"),
);
// Server redirects do not run on a React Router click. Keep all internal
// journey links on their canonical routes, including those inside articles.
if (fs.existsSync(redirectsPath)) {
  const aliases = [...read(redirectsPath).matchAll(/^(\/\S+)\s+(\/\S+)\s+301$/gm)];
  const components = walk(path.join(ROOT, "src"), file => file.endsWith(".tsx") && file !== APP_FILE);
  for (const [, alias, target] of aliases) {
    if (!staticRoutes.includes(target)) error(`Redirect target has no route: ${target}`);
    for (const file of components) {
      if (read(file).includes('"' + alias + '"') || read(file).includes('"' + alias + '/"')) {
        error(`Use ${target}/ instead of ${alias} in ${path.relative(ROOT, file)}`);
      }
    }
  }
}
for (const routePath of staticRoutes) {
  const filePath = routeFile(routePath);
  if (!fs.existsSync(filePath)) {
    error(`Missing static route shell for ${routePath}: ${path.relative(ROOT, filePath)}`);
    continue;
  }

  const html = read(filePath);
  const expectedCanonical = `${SITE_URL}${routePath === "/" ? "" : routePath}/`;
  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (!canonicalMatch) {
    error(`No canonical in ${routePath}`);
  } else {
    if (canonicalMatch[1] !== expectedCanonical) {
      error(`Canonical mismatch for ${routePath}: ${canonicalMatch[1]}`);
    }
  }
}

const siteMap = read(path.join(DIST_DIR, "sitemap.xml"));
const publicUrls = new Set([...siteMap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
for (const url of publicUrls) {
  const page = routeFile(new URL(url).pathname);
  if (!fs.existsSync(page)) {
    error(`Missing sitemap target: ${url}`);
    continue;
  }
  const html = read(page);
  if (!html.includes(`<link rel="canonical" href="${url}"`)) error(`Sitemap/canonical mismatch: ${url}`);
  if (html.includes('name="robots" content="noindex')) error(`Private route in sitemap: ${url}`);
}
for (const route of ["/offers/", "/bathroom-renovation-riyadh/", "/construction-company-riyadh/"]) {
  if (!publicUrls.has(SITE_URL + route)) error(`Missing public service: ${route}`);
  const html = read(routeFile(route));
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  if (!title || !html.includes(`>${title}</h1>`)) error(`Incorrect static fallback: ${route}`);
}

const htmlFiles = walk(DIST_DIR, (filePath) => filePath.endsWith(".html"));
for (const htmlFile of htmlFiles) {
  const html = read(htmlFile);
  for (const assetUrl of extractAssets(html)) {
    const cleanUrl = assetUrl.split("?")[0].split("#")[0];
    const assetPath = path.join(DIST_DIR, cleanUrl.replace(/^\//, ""));
    if (!fs.existsSync(assetPath)) {
      error(`${path.relative(DIST_DIR, htmlFile)} references missing asset ${cleanUrl}`);
      continue;
    }

    const firstBytes = fs.readFileSync(assetPath).subarray(0, 100).toString("utf8").trimStart();
    if (/^<!doctype html>|^<html/i.test(firstBytes)) {
      error(`${cleanUrl} contains HTML instead of an asset`);
    }
  }
}

const timelineSourceFiles = [
  path.join(
    ROOT,
    "src",
    "engineering-insights",
    "construction-and-finishing-stages",
    "HowLongDoesItTakeToBuildVillaRiyadh.tsx",
  ),
  path.join(ROOT, "scripts", "generate-image-sitemap.mjs"),
];
const timelineFeatureEnabled = timelineSourceFiles.some(
  (filePath) => fs.existsSync(filePath) && read(filePath).includes("villa-stage-01.webp"),
);

if (timelineFeatureEnabled) {
  const timelineImages = Array.from({ length: 6 }, (_, index) =>
    path.join(
      DIST_DIR,
      "images",
      "timeline",
      `villa-stage-${String(index + 1).padStart(2, "0")}.webp`,
    ),
  );
  for (const imagePath of timelineImages) {
    if (!fs.existsSync(imagePath)) {
      error(`Missing timeline image: ${path.relative(ROOT, imagePath)}`);
    }
  }

  const imageSitemapPath = path.join(DIST_DIR, "image-sitemap.xml");
  if (!fs.existsSync(imageSitemapPath)) {
    error("dist/image-sitemap.xml is missing");
  } else {
    const imageSitemap = read(imageSitemapPath);
    for (let index = 1; index <= 6; index += 1) {
      const fileName = `villa-stage-${String(index).padStart(2, "0")}.webp`;
      if (!imageSitemap.includes(fileName)) {
        error(`Image sitemap is missing ${fileName}`);
      }
    }
  }
}


if (!fs.existsSync(VIDEOS_FILE)) {
  error("src/data/videos.json is missing");
} else {
  let videos = [];
  try {
    videos = JSON.parse(read(VIDEOS_FILE));
  } catch (parseError) {
    error(`Unable to parse videos.json: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
  }

  if (Array.isArray(videos)) {
    const videoSitemapPath = path.join(DIST_DIR, "video-sitemap.xml");
    const mainSitemapPath = path.join(DIST_DIR, "sitemap.xml");
    const builtRssPath = path.join(DIST_DIR, "rss.xml");

    if (!fs.existsSync(videoSitemapPath)) {
      error("dist/video-sitemap.xml is missing");
    } else {
      const videoSitemap = read(videoSitemapPath);
      const urlCount = (videoSitemap.match(/<url>/g) || []).length;
      const videoCount = (videoSitemap.match(/<video:video>/g) || []).length;
      if (urlCount !== videos.length || videoCount !== videos.length) {
        error(`Video sitemap mismatch: videos.json=${videos.length}, urls=${urlCount}, videos=${videoCount}`);
      }
    }

    const mainSitemap = fs.existsSync(mainSitemapPath) ? read(mainSitemapPath) : "";
    const builtRss = fs.existsSync(builtRssPath) ? read(builtRssPath) : "";

    for (const video of videos) {
      const routePath = `/videos/${video.slug}`;
      const pageFile = routeFile(routePath);
      if (!fs.existsSync(pageFile)) {
        error(`Missing pre-rendered video page for ${routePath}`);
      } else {
        const pageHtml = read(pageFile);
        const videoObjectCount = (pageHtml.match(/\"@type\":\"VideoObject\"/g) || []).length;
        if (videoObjectCount !== 1) {
          error(`Expected exactly one VideoObject in ${routePath}, found ${videoObjectCount}`);
        }
      }

      const coverPath = path.join(DIST_DIR, String(video.cover || "").replace(/^\//, ""));
      if (!fs.existsSync(coverPath)) {
        error(`Missing video cover for ${routePath}: ${video.cover}`);
      }

      const absoluteUrl = `${SITE_URL}${routePath}/`;
      if (!mainSitemap.includes(`<loc>${absoluteUrl}</loc>`)) {
        error(`Main sitemap is missing ${absoluteUrl}`);
      }
      if (!builtRss.includes(`<link>${absoluteUrl}</link>`)) {
        error(`RSS is missing ${absoluteUrl}`);
      }
    }
  } else {
    error("videos.json must contain an array");
  }
}


if (fs.existsSync(VIDEOS_LIBRARY_FILE)) {
  const librarySource = read(VIDEOS_LIBRARY_FILE);
  if (librarySource.includes('"@type": "VideoObject"') || librarySource.includes("buildVideoSchema")) {
    error("Video library must not emit standalone VideoObject schemas; each video owns its schema on /videos/:slug");
  }
}

const rssPath = path.join(DIST_DIR, "rss.xml");
if (!fs.existsSync(rssPath)) {
  error("dist/rss.xml is missing");
} else {
  const sourceRssPath = path.join(ROOT, "public", "rss.xml");
  if (fs.existsSync(sourceRssPath)) {
    const sourceRss = read(sourceRssPath);
    const builtRss = read(rssPath);
    if (sourceRss !== builtRss) {
      error("dist/rss.xml does not match public/rss.xml");
    }
  }
}

if (warnings.length) {
  for (const message of warnings) console.warn(`⚠️ ${message}`);
}

if (errors.length) {
  for (const message of errors) console.error(`❌ ${message}`);
  console.error(`\nBuild verification failed with ${errors.length} error(s).`);
  process.exit(1);
}

console.log(
  `✅ Build verified: ${htmlFiles.length} HTML files, ${staticRoutes.length} static routes, all referenced assets exist`,
);
