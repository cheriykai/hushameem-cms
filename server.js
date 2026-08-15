const http = require("http");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const ARTICLES_FILE = path.join(DATA_DIR, "articles.json");
const BOOKS_FILE = path.join(DATA_DIR, "books.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const SEED_DATA_DIR = process.env.SEED_DATA_DIR || path.join(ROOT, "seed-data");
const SEED_ARTICLES_FILE = path.join(SEED_DATA_DIR, "articles.json");
const SEED_BOOKS_FILE = path.join(SEED_DATA_DIR, "books.json");
const SEED_UPLOADS_DIR = path.join(SEED_DATA_DIR, "uploads");
const PORT = Number(process.env.PORT || 3000);
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "change-me-now";
const SESSION_SECRET =
  process.env.SESSION_SECRET || "development-secret-change-this-before-production";
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const MAX_IMAGE_SIZE = 1024 * 1024 * 2;
const MAX_BODY_SIZE = 1024 * 1024 * 4;
const ASSET_VERSION = "20260815-1";
const ARTICLES_PER_PAGE = 6;
const ALLOWED_IMAGE_TYPES = new Map([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]]
]);

const TEXT = {
  dv: {
    siteName: "ޙުސައިން ޝަމީމު",
    intro: "ޤާނޫނު، ޢަދުލު، އަދި އިޖްތިމާޢީ މައްސަލަތަކާ ގުޅޭ ލިޔުންތައް.",
    articles: "ލިޔުންތައް",
    featured: "އިސް ލިޔުން",
    readMore: "އިތުރަށް ކިޔާ",
    search: "ހޯދާ",
    searchPlaceholder: "ލިޔުމެއް ހޯދާ...",
    searchResults: "ހޯދުމުގެ ނަތީޖާ",
    noResults: "މި ހޯދުމަށް ލިޔުމެއް ނުފެނުނެވެ.",
    english: "English",
    dhivehi: "ދިވެހި",
    back: "ފަހަތަށް",
    profile: "ތައާރަފް",
    admin: "އެޑްމިން",
    published: "ޝާއިޢުކުރެވިފައި"
  },
  en: {
    siteName: "Hussain Shameem",
    intro: "Articles on law, justice, and public issues.",
    articles: "Articles",
    featured: "Featured",
    readMore: "Read more",
    search: "Search",
    searchPlaceholder: "Search articles...",
    searchResults: "Search results",
    noResults: "No articles matched your search.",
    english: "English",
    dhivehi: "ދިވެހި",
    back: "Back",
    profile: "Profile",
    admin: "Admin",
    published: "Published"
  }
};

function seedArticles() {
  const now = new Date().toISOString();

  return [
    {
      id: "acc-corruption-reform",
      slug: "acc-corruption-reform",
      status: "published",
      featured: true,
      date: "2026-06-01",
      tags: { dv: ["corruption", "governance", "justice"], en: [] },
      title: {
        dv: "ކޮރަޕްޝަންގެ މައްސަލަ ބެލުމަށް އޭސީސީ އުވާލުން",
        en: "Replacing the ACC to Tackle Corruption"
      },
      excerpt: {
        dv: "ކޮރަޕްޝަން ދުރުކުރުމަށް އަލުން ވިސްނަންޖެހޭ އިދާރީ އަދި ގާނޫނީ ނިޒާމުތަކާ ބެހޭ ކުރު ތަޢާރަފެއް.",
        en: "A short proposal on rebuilding the anti-corruption system with clearer authority, measurable outcomes, and stronger accountability."
      },
      body: {
        dv: "ކޮރަޕްޝަން ނައްތާލުމަށް އަދި ޢާންމުންގެ އިތުބާރު އަލުން ހޯދުމަށް، ނިޒާމު ފާހަގަކޮށް ނަތީޖާ މިންކުރެވޭ ގޮތަކަށް ބަދަލުކުރަންޖެހެއެވެ.\n\nމި ނަމޫނާ ލިޔުމަކީ އަލުން ހަދާ ސައިޓްގެ ސީޑް ކޮންޓެންޓެވެ. އެޑްމިން ޕެނެލްއިން މުޅި ލިޔުން ބަދަލުކޮށް ޝާއިޢުކުރެވޭނެއެވެ.",
        en: "A modern anti-corruption framework should make responsibility visible, publish measurable progress, and keep the investigating authority independent from day-to-day politics.\n\nThis is seed content for the rebuild. The full article can be replaced from the admin panel."
      },
      createdAt: now,
      updatedAt: now
    },
    {
      id: "court-gag-orders",
      slug: "court-gag-orders",
      status: "published",
      featured: false,
      date: "2026-05-10",
      tags: { dv: ["law", "courts", "free expression"], en: [] },
      title: {
        dv: "ޝަރީޢަތުގައި ހިނގާ މައްސަލަތަކާ ގުޅިގެން އަނގަ ބަންދުކުރުވުން",
        en: "Gag Orders in Ongoing Court Cases"
      },
      excerpt: {
        dv: "ކޯޓުގައި ހިނގާ މައްސަލަތަކާ ގުޅޭ އަނގަބަންދުކުރުމުގެ އަމުރުތަކާ އެ އަމުރުތަކުގެ ގާނޫނީ މާނަ ބަލައިލުން.",
        en: "A look at publication limits connected to ongoing court proceedings and their legal boundaries."
      },
      body: {
        dv: "އަނގަބަންދުކުރުމުގެ އަމުރުތަކީ ޢާންމުންގެ މަޢުލޫމާތުގެ ޙައްގާއި ޢަދުލުވެރި މައްސަލަ ހިންގުމުގެ އެކި މަސްލަޙަތުތައް އެކުލަވާލަންޖެހޭ ދާއިރާއެކެވެ.",
        en: "Gag orders sit at the boundary between open justice and the protection of proceedings. Any order should be narrow, reasoned, and easy to challenge."
      },
      createdAt: now,
      updatedAt: now
    },
    {
      id: "domestic-violence-centre",
      slug: "domestic-violence-centre",
      status: "published",
      featured: false,
      date: "2026-02-06",
      tags: { dv: ["society", "domestic violence", "policy"], en: [] },
      title: {
        dv: "އަނިޔާކުރާ މީހާ ބަލަހައްޓާ މަރުކަޒު",
        en: "A Centre for Domestic Violence Offenders"
      },
      excerpt: {
        dv: "ގެވެށި އަނިޔާގެ ޝިކާރައަކަށްވާ މީހާ އުފުރާލުމުގެ ބަދަލުގައި އަނިޔާކުރާ މީހާ ހަމަޖެއްސުމާ ބެހޭ ހުށަހެޅުމެއް.",
        en: "A policy idea that shifts emergency removal away from victims and toward supervised rehabilitation for offenders."
      },
      body: {
        dv: "ގެވެށި އަނިޔާގެ ޙައްލަށް ޝެލްޓަރުތަކާއި ގާނޫނީ އެހީ ބޭނުންވާ ހާލުގައި، އަނިޔާކުރާ މީހާގެ އަޚުލާޤީ އަދި ޢަމަލީ ބަދަލުވުންވެސް ނިޒާމުގެ މައިގަނޑު ބައެއްކަމަށް ބެލެވެއެވެ.",
        en: "Domestic violence response needs immediate safety for victims, but it also needs structured intervention for offenders so the harm is not simply moved from one place to another."
      },
      createdAt: now,
      updatedAt: now
    },
    {
      id: "ban-gambling",
      slug: "ban-gambling",
      status: "published",
      featured: false,
      date: "2026-01-26",
      tags: { dv: ["law", "society", "gambling"], en: [] },
      title: {
        dv: "ޖުވާކުޅުން މަނާކުރުން",
        en: "Banning Gambling"
      },
      excerpt: {
        dv: "ޖިނާއީ ޢަދުލުގެ ޙައްލާއެކު އިޖްތިމާޢީ، އިޤްޠިޞާދީ، އަދި ޞިއްޙީ ޙައްލުތައްވެސް ބޭނުންވާ މައްސަލައެއް.",
        en: "A note on why criminal law alone is not enough when dealing with gambling and related harms."
      },
      body: {
        dv: "ޖުވާކުޅުން މަނާކުރުމަކީ ގާނޫނީ ކަންކަމާއެކު އިޖްތިމާޢީ އަދި ޞިއްޙީ ޙައްލުތައް އެކުލަވާލަންޖެހޭ ފުޅާ ކަމެކެވެ.",
        en: "A ban can set a legal boundary, but behaviour changes only when law, treatment, public awareness, and financial protections work together."
      },
      createdAt: now,
      updatedAt: now
    }
  ];
}

function seedBooks() {
  return [];
}

async function ensureData() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(ARTICLES_FILE)) {
    if (fs.existsSync(SEED_ARTICLES_FILE)) {
      await fsp.copyFile(SEED_ARTICLES_FILE, ARTICLES_FILE);
    } else {
      await writeJson(ARTICLES_FILE, seedArticles());
    }
  }

  if (!fs.existsSync(BOOKS_FILE)) {
    if (fs.existsSync(SEED_BOOKS_FILE)) {
      await fsp.copyFile(SEED_BOOKS_FILE, BOOKS_FILE);
    } else {
      await writeJson(BOOKS_FILE, seedBooks());
    }
  }

  if (fs.existsSync(SEED_UPLOADS_DIR)) {
    const existingUploads = await fsp.readdir(UPLOADS_DIR).catch(() => []);
    if (!existingUploads.length) {
      await fsp.cp(SEED_UPLOADS_DIR, UPLOADS_DIR, { recursive: true });
    }
  }
}

async function readJson(file, fallback) {
  try {
    const content = await fsp.readFile(file, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeJson(file, value) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fsp.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await fsp.rename(tmp, file);
}

async function loadArticles() {
  const articles = await readJson(ARTICLES_FILE, []);
  return articles.sort((a, b) => {
    const byDate = String(b.date || "").localeCompare(String(a.date || ""));
    return byDate || String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
  });
}

async function saveArticles(articles) {
  await writeJson(ARTICLES_FILE, articles);
}

async function loadBooks() {
  const books = await readJson(BOOKS_FILE, []);
  return books.sort((a, b) => {
    const byOrder = Number(a.order || 0) - Number(b.order || 0);
    const byDate = String(b.publicationDate || "").localeCompare(String(a.publicationDate || ""));
    return byOrder || byDate || String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
  });
}

async function saveBooks(books) {
  await writeJson(BOOKS_FILE, books);
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value = "") {
  return escapeHtml(value).replace(/`/g, "&#096;");
}

function pick(value, lang) {
  if (!value) return "";
  return value[lang] || value.dv || value.en || "";
}

function pickStrict(value, lang) {
  if (!value) return "";
  return String(value[lang] || "").trim();
}

function hasArticleLanguage(article, lang) {
  return Boolean(pickStrict(article.title, lang) && pickStrict(article.body, lang));
}

function getArticleTags(article, lang) {
  if (!article) return [];
  const tags = article.tags;
  if (Array.isArray(tags)) return lang === "dv" ? tags : [];
  if (!tags || typeof tags !== "object") return [];
  return Array.isArray(tags[lang]) ? tags[lang] : [];
}

function hasBookLanguage(book, lang) {
  return Boolean(pickStrict(book.title, lang));
}

function formatInline(value = "") {
  return escapeHtml(value)
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\+\+([^+\n]+)\+\+/g, "<u>$1</u>");
}

function textToHtml(value) {
  return escapeHtml(value)
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function richTextToHtml(value = "") {
  const lines = String(value || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let index = 0;

  const readUntilBlank = (transformLine) => {
    const group = [];
    while (index < lines.length && lines[index].trim()) {
      group.push(transformLine(lines[index]));
      index += 1;
    }
    return group;
  };

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quoteLines = readUntilBlank((item) => item.trim().replace(/^>\s?/, ""));
      blocks.push(`<blockquote><p>${quoteLines.map(formatInline).join("<br>")}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
        index += 1;
      }
      blocks.push(`<ul>${items.map((item) => `<li>${formatInline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    const paragraphLines = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^>\s?/.test(lines[index].trim()) &&
      !/^[-*]\s+/.test(lines[index].trim())
    ) {
      paragraphLines.push(lines[index]);
      index += 1;
    }
    blocks.push(`<p>${paragraphLines.map(formatInline).join("<br>")}</p>`);
  }

  return blocks.join("");
}

function normalizeQuery(value = "") {
  return String(value).trim().toLocaleLowerCase();
}

function articleHaystack(article, lang) {
  return [
    article.slug,
    article.date,
    ...getArticleTags(article, lang),
    article.title?.[lang],
    article.excerpt?.[lang],
    article.body?.[lang]
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();
}

function searchArticles(articles, query, lang = "dv") {
  const normalized = normalizeQuery(query);
  if (!normalized) return articles;
  const terms = normalized.split(/\s+/).filter(Boolean);
  return articles.filter((article) => {
    const haystack = articleHaystack(article, lang);
    return terms.every((term) => haystack.includes(term));
  });
}

function tagKey(tag) {
  return normalizeQuery(tag);
}

function getPublishedTags(articles, lang) {
  const tags = new Map();

  for (const article of articles) {
    for (const tag of getArticleTags(article, lang)) {
      const clean = String(tag || "").trim();
      if (!clean) continue;
      const key = tagKey(clean);
      if (!tags.has(key)) tags.set(key, clean);
    }
  }

  return Array.from(tags.values()).sort((a, b) => a.localeCompare(b));
}

function filterArticlesByTag(articles, selectedTag, lang) {
  const selected = tagKey(selectedTag);
  if (!selected) return articles;
  return articles.filter((article) => getArticleTags(article, lang).some((tag) => tagKey(tag) === selected));
}

function parseTags(value) {
  return String(value || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function langPrefix(lang) {
  return lang === "en" ? "/en" : "";
}

function publicHref(pathname, lang) {
  if (pathname === "/") return lang === "en" ? "/en" : "/";
  return `${langPrefix(lang)}${pathname}`;
}

function languageSwitchHref(url, lang) {
  const current = new URL(url);
  const isEnglish = current.pathname === "/en" || current.pathname.startsWith("/en/");
  const targetPath = isEnglish
    ? current.pathname.replace(/^\/en/, "") || "/"
    : `/en${current.pathname === "/" ? "" : current.pathname}`;
  return `${targetPath}${current.search}`;
}

function formatDate(dateValue, lang) {
  if (!dateValue) return "";
  const date = new Date(`${dateValue}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return escapeHtml(dateValue);

  try {
    return new Intl.DateTimeFormat(lang === "dv" ? "dv-MV" : "en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    }).format(date);
  } catch {
    return dateValue;
  }
}

function slugify(value) {
  const slug = String(value || "")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[-\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `article-${Date.now()}`;
}

function uniqueSlug(base, articles, currentId) {
  const initial = slugify(base);
  let candidate = initial;
  let index = 2;

  while (articles.some((article) => article.slug === candidate && article.id !== currentId)) {
    candidate = `${initial}-${index}`;
    index += 1;
  }

  return candidate;
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        const key = index === -1 ? part : part.slice(0, index);
        const value = index === -1 ? "" : part.slice(index + 1);
        return [decodeURIComponent(key), decodeURIComponent(value)];
      })
  );
}

function hmac(value) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
}

function secureEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function createSessionCookie(username) {
  const payload = Buffer.from(
    JSON.stringify({
      user: username,
      csrf: crypto.randomBytes(18).toString("base64url"),
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
    })
  ).toString("base64url");
  const signature = hmac(payload);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `session=${payload}.${signature}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

function clearSessionCookie() {
  return "session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0";
}

function getSession(req) {
  const session = parseCookies(req).session;
  if (!session || !session.includes(".")) return null;
  const [payload, signature] = session.split(".");

  if (!secureEqual(hmac(payload), signature)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

function isAdmin(req) {
  const session = getSession(req);
  return session?.user === ADMIN_USERNAME ? session : null;
}

async function readBody(req, maxSize = MAX_BODY_SIZE) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > maxSize) {
        reject(Object.assign(new Error("Request body too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function createForm(fields = new Map(), files = new Map()) {
  return {
    get(name) {
      return fields.has(name) ? fields.get(name) : null;
    },
    file(name) {
      return files.get(name) || null;
    }
  };
}

function parseHeaderParams(value = "") {
  const params = new Map();
  const parts = value.split(";").map((part) => part.trim());
  params.set("", parts.shift() || "");

  for (const part of parts) {
    const [rawKey, ...rawValue] = part.split("=");
    const key = rawKey.toLowerCase();
    const joined = rawValue.join("=");
    const unquoted = joined.replace(/^"|"$/g, "");
    params.set(key, unquoted);
  }

  return params;
}

function parseMultipartForm(contentType, body) {
  const boundary = parseHeaderParams(contentType).get("boundary");
  if (!boundary) {
    throw Object.assign(new Error("Missing multipart boundary."), { statusCode: 400 });
  }

  const fields = new Map();
  const files = new Map();
  const boundaryBuffer = Buffer.from(`--${boundary}`);
  let position = body.indexOf(boundaryBuffer);

  while (position !== -1) {
    position += boundaryBuffer.length;
    const marker = body.slice(position, position + 2).toString("utf8");
    if (marker === "--") break;
    if (marker === "\r\n") position += 2;

    const next = body.indexOf(boundaryBuffer, position);
    if (next === -1) break;

    let part = body.slice(position, next);
    if (part.slice(-2).toString("utf8") === "\r\n") {
      part = part.slice(0, -2);
    }

    const headerEnd = part.indexOf(Buffer.from("\r\n\r\n"));
    if (headerEnd !== -1) {
      const headerLines = part.slice(0, headerEnd).toString("utf8").split("\r\n");
      const content = part.slice(headerEnd + 4);
      const headers = new Map();

      for (const line of headerLines) {
        const separator = line.indexOf(":");
        if (separator !== -1) {
          headers.set(line.slice(0, separator).trim().toLowerCase(), line.slice(separator + 1).trim());
        }
      }

      const disposition = parseHeaderParams(headers.get("content-disposition") || "");
      const name = disposition.get("name");
      const filename = disposition.get("filename");

      if (name && filename) {
        files.set(name, {
          filename,
          contentType: (headers.get("content-type") || "application/octet-stream").toLowerCase(),
          buffer: content
        });
      } else if (name) {
        fields.set(name, content.toString("utf8"));
      }
    }

    position = next;
  }

  return createForm(fields, files);
}

async function readForm(req) {
  const contentType = req.headers["content-type"] || "";
  const body = await readBody(req);

  if (contentType.startsWith("multipart/form-data")) {
    return parseMultipartForm(contentType, body);
  }

  const params = new URLSearchParams(body.toString("utf8"));
  const fields = new Map();
  for (const [key, value] of params) fields.set(key, value);
  return createForm(fields);
}

function setSecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https://shameem-blog.sgp1.digitaloceanspaces.com; script-src 'self'; style-src 'self'; base-uri 'self'; form-action 'self'"
  );
}

function send(res, statusCode, content, contentType = "text/html; charset=utf-8", headers = {}) {
  setSecurityHeaders(res);
  res.writeHead(statusCode, { "Content-Type": contentType, ...headers });
  res.end(content);
}

function redirect(res, location, headers = {}) {
  setSecurityHeaders(res);
  res.writeHead(303, { Location: location, ...headers });
  res.end();
}

function notFound(res, lang = "dv") {
  send(
    res,
    404,
    renderLayout({
      lang,
      title: lang === "dv" ? "ޞަފްޙާ ނުފެނުނު" : "Page not found",
      body: `<main class="page-shell"><p class="eyebrow">404</p><h1>${lang === "dv" ? "ޞަފްޙާ ނުފެނުނެވެ" : "Page not found"}</h1><p>${lang === "dv" ? "އެހެން ލިންކެއް ތަޖުރިބާކުރައްވާ." : "Try another link."}</p></main>`,
      currentUrl: lang === "en" ? "/en" : "/"
    })
  );
}

async function serveStatic(req, res, pathname) {
  const relative = pathname.replace(/^\/+/, "");
  const filePath = path.normalize(path.join(PUBLIC_DIR, relative));
  const isInsidePublic = !path.relative(PUBLIC_DIR, filePath).startsWith("..");

  if (!isInsidePublic || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    notFound(res);
    return;
  }

  const ext = path.extname(filePath);
  const type =
    ext === ".css"
      ? "text/css; charset=utf-8"
      : ext === ".js"
        ? "text/javascript; charset=utf-8"
        : ext === ".svg"
          ? "image/svg+xml; charset=utf-8"
          : ext === ".png"
            ? "image/png"
            : ext === ".jpg" || ext === ".jpeg"
              ? "image/jpeg"
              : ext === ".webp"
                ? "image/webp"
                : "application/octet-stream";

  const content = await fsp.readFile(filePath);
  send(res, 200, content, type, { "Cache-Control": "public, max-age=3600" });
}

async function serveUpload(req, res, pathname) {
  const relative = pathname.replace(/^\/uploads\/+/, "");
  const filePath = path.normalize(path.join(UPLOADS_DIR, relative));
  const isInsideUploads = !path.relative(UPLOADS_DIR, filePath).startsWith("..");

  if (!isInsideUploads || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    notFound(res);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const type = ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "application/octet-stream";
  const content = await fsp.readFile(filePath);
  send(res, 200, content, type, { "Cache-Control": "public, max-age=31536000, immutable" });
}

function renderLayout({ lang, title, description = "", body, currentUrl }) {
  const t = TEXT[lang];
  const dir = lang === "dv" ? "rtl" : "ltr";
  const alternateHref = languageSwitchHref(`http://site.local${currentUrl || "/"}`, lang);
  const alternateLabel = lang === "dv" ? t.english : t.dhivehi;

  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeAttr(description || t.intro)}">
  <title>${escapeHtml(title)} | ${escapeHtml(t.siteName)}</title>
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css?v=${ASSET_VERSION}">
  <script defer src="/app.js?v=${ASSET_VERSION}"></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="${publicHref("/", lang)}" aria-label="${escapeAttr(t.siteName)}">
      <span>${escapeHtml(t.siteName)}</span>
    </a>
    <nav class="site-nav" aria-label="Main">
      <a href="${publicHref("/", lang)}">${escapeHtml(t.articles)}</a>
      <a href="${publicHref("/profile", lang)}">${escapeHtml(t.profile)}</a>
      <a href="${alternateHref}" hreflang="${lang === "dv" ? "en" : "dv"}">${escapeHtml(alternateLabel)}</a>
    </nav>
  </header>
  ${body}
</body>
</html>`;
}

function renderSearchForm(lang, query) {
  const t = TEXT[lang];
  return `<form class="search-bar" action="${publicHref("/", lang)}" method="get" role="search">
    <label class="sr-only" for="q">${escapeHtml(t.search)}</label>
    <input id="q" name="q" type="search" value="${escapeAttr(query)}" placeholder="${escapeAttr(t.searchPlaceholder)}" autocomplete="off">
    <button class="icon-button" type="submit" aria-label="${escapeAttr(t.search)}">
      <span aria-hidden="true">⌕</span>
    </button>
  </form>`;
}

function imageAlt(article, lang) {
  return pickStrict(article.image?.alt, lang) || pickStrict(article.title, lang);
}

function renderArticleImage(article, lang, className) {
  if (!article.image?.src) return "";
  return `<figure class="${className}">
    <img src="${escapeAttr(article.image.src)}" alt="${escapeAttr(imageAlt(article, lang))}" loading="lazy">
  </figure>`;
}

function renderArticleCard(article, lang) {
  const t = TEXT[lang];
  const title = pickStrict(article.title, lang);
  const excerpt = pickStrict(article.excerpt, lang);
  const url = publicHref(`/articles/${article.slug}`, lang);

  return `<article class="article-row">
    <a class="article-row-link" href="${url}">
      <div class="article-row-copy">
        <time datetime="${escapeAttr(article.date)}">${escapeHtml(formatDate(article.date, lang))}</time>
        <h3>${escapeHtml(title)}</h3>
        ${excerpt ? `<p>${escapeHtml(excerpt)}</p>` : ""}
        <span class="read-more">${escapeHtml(t.readMore)}</span>
      </div>
    </a>
  </article>`;
}

function parsePage(value) {
  const page = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function homeHref({ lang, query = "", tag = "", page = 1 }) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (tag) params.set("tag", tag);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return `${publicHref("/", lang)}${queryString ? `?${queryString}` : ""}`;
}

function renderPagination({ lang, query, selectedTag, currentPage, totalPages }) {
  if (totalPages <= 1) return "";

  const labels =
    lang === "dv"
      ? { pagination: "ސަފުޙާ", previous: "ފަހަތަށް", next: "ކުރިއަށް" }
      : { pagination: "Pagination", previous: "Previous", next: "Next" };

  const pageLinks = Array.from({ length: totalPages }, (_, index) => {
    const page = index + 1;
    const isCurrent = page === currentPage;
    return isCurrent
      ? `<span class="pagination-number is-current" aria-current="page">${page}</span>`
      : `<a class="pagination-number" href="${escapeAttr(homeHref({ lang, query, tag: selectedTag, page }))}">${page}</a>`;
  }).join("");

  const previous =
    currentPage > 1
      ? `<a class="pagination-link" href="${escapeAttr(homeHref({ lang, query, tag: selectedTag, page: currentPage - 1 }))}">${escapeHtml(labels.previous)}</a>`
      : `<span class="pagination-link is-disabled" aria-disabled="true">${escapeHtml(labels.previous)}</span>`;
  const next =
    currentPage < totalPages
      ? `<a class="pagination-link" href="${escapeAttr(homeHref({ lang, query, tag: selectedTag, page: currentPage + 1 }))}">${escapeHtml(labels.next)}</a>`
      : `<span class="pagination-link is-disabled" aria-disabled="true">${escapeHtml(labels.next)}</span>`;

  return `<nav class="pagination" aria-label="${escapeAttr(labels.pagination)}">
    ${previous}
    <div class="pagination-pages">${pageLinks}</div>
    ${next}
  </nav>`;
}

function renderTagFilters({ lang, tags, selectedTag, query }) {
  if (!tags.length) return "";

  const labels = lang === "dv" ? { label: "ޓެގްތައް", all: "ހުރިހާ" } : { label: "Tags", all: "All" };
  const selected = tagKey(selectedTag);
  const allActive = !selected;
  const all = allActive
    ? `<span class="tag-filter is-active" aria-current="true">${escapeHtml(labels.all)}</span>`
    : `<a class="tag-filter" href="${escapeAttr(homeHref({ lang, query }))}">${escapeHtml(labels.all)}</a>`;
  const links = tags
    .map((tag) => {
      const active = tagKey(tag) === selected;
      return active
        ? `<span class="tag-filter is-active" aria-current="true">${escapeHtml(tag)}</span>`
        : `<a class="tag-filter" href="${escapeAttr(homeHref({ lang, query, tag }))}">${escapeHtml(tag)}</a>`;
    })
    .join("");

  return `<nav class="tag-filter-bar" aria-label="${escapeAttr(labels.label)}">${all}${links}</nav>`;
}

function renderHome({ lang, articles, query, selectedTag, page, currentUrl }) {
  const t = TEXT[lang];
  const published = articles.filter(
    (article) => article.status === "published" && hasArticleLanguage(article, lang)
  );
  const tags = getPublishedTags(published, lang);
  const tagged = filterArticlesByTag(published, selectedTag, lang);
  const filtered = searchArticles(tagged, query, lang);
  const featured = !query && !selectedTag
    ? published.find((article) => article.featured) || published[0]
    : null;
  const list = featured
    ? filtered.filter((article) => article.id !== featured.id)
    : filtered;
  const totalPages = Math.max(1, Math.ceil(list.length / ARTICLES_PER_PAGE));
  const currentPage = Math.min(parsePage(page), totalPages);
  const paginatedList = list.slice(
    (currentPage - 1) * ARTICLES_PER_PAGE,
    currentPage * ARTICLES_PER_PAGE
  );

  const body = `<main>
    <section class="intro-band">
      <div class="page-shell intro-grid">
        ${featured ? renderArticleImage(featured, lang, "featured-image") : ""}
        <div class="featured-article">
          <p class="eyebrow">${escapeHtml(t.featured)}</p>
          <h1>${escapeHtml(featured ? pickStrict(featured.title, lang) : t.siteName)}</h1>
          <p class="intro-copy">${escapeHtml(featured ? pickStrict(featured.excerpt, lang) : t.intro)}</p>
          ${featured ? `<a class="text-link" href="${publicHref(`/articles/${featured.slug}`, lang)}">${escapeHtml(t.readMore)}</a>` : ""}
        </div>
      </div>
    </section>
    <section class="page-shell article-section">
      <div class="search-panel archive-search" aria-label="${escapeAttr(t.search)}">
        ${renderSearchForm(lang, query)}
      </div>
      <div class="section-heading">
        <p class="eyebrow">${escapeHtml(query ? t.searchResults : t.published)}</p>
        <h2>${escapeHtml(query ? `"${query}"` : selectedTag || t.articles)}</h2>
      </div>
      ${renderTagFilters({ lang, tags, selectedTag, query })}
      <div class="article-list">
        ${
          paginatedList.length
            ? paginatedList.map((article) => renderArticleCard(article, lang)).join("")
            : `<p class="empty-state">${escapeHtml(t.noResults)}</p>`
        }
      </div>
      ${renderPagination({ lang, query, selectedTag, currentPage, totalPages })}
    </section>
  </main>`;

  return renderLayout({
    lang,
    title: query ? `${t.searchResults}: ${query}` : selectedTag ? `${selectedTag} | ${t.articles}` : t.articles,
    description: t.intro,
    body,
    currentUrl
  });
}

function renderArticlePage({ lang, article, currentUrl }) {
  const t = TEXT[lang];
  const title = pickStrict(article.title, lang);
  const excerpt = pickStrict(article.excerpt, lang);
  const body = `<main class="page-shell reading-shell">
    <a class="text-link back-link" href="${publicHref("/", lang)}">${escapeHtml(t.back)}</a>
    <article class="article-page">
      <time datetime="${escapeAttr(article.date)}">${escapeHtml(formatDate(article.date, lang))}</time>
      <h1>${escapeHtml(title)}</h1>
      ${excerpt ? `<p class="article-deck">${escapeHtml(excerpt)}</p>` : ""}
      ${renderArticleImage(article, lang, "article-hero-image")}
      <div class="article-body">
        ${richTextToHtml(pickStrict(article.body, lang))}
      </div>
    </article>
  </main>`;

  return renderLayout({
    lang,
    title,
    description: excerpt,
    body,
    currentUrl
  });
}

const PROFILE_BODY_DV = `ދިވެހިރާއްޖޭގެ ހަތަރުވަނަ ޕްރޮސިކިއުޓަރ ޖެނެރަލް އަލްއުސްތާޛު ޙުސައިން ޝަމީމަކީ މިހާރު ޢަމަލުކުރަމުންދާ ދިވެހިރާއްޖޭގެ ޖުމުހޫރިއްޔާގެ ޤާނޫނުއަސާސީގެ ދަށުން ޕްރޮސިކިއުޓަރ ޖެނެރަލްގެ މަޤާމާއި ޕްރޮސިކިއުޓަރ ޖެނެރަލްގެ އޮފީހެއް އުފެދުނުއިރު، ދިވެހިރާއްޖޭގެ ފުރަތަމަ ޕްރޮސިކިއުޓަރ ޖެނެރަލް އަލްއުސްތާޛު އަޙްމަދު މުޢިއްޒާއެކު މަސައްކަތްކުރެއްވި ޕްރޮސިކިއުޓަރ ޖެނެރަލްގެ އޮފީހުގެ ދެވަނަ މުވައްޒަފެވެ. އޭގެ އިތުރުން، އޭނާއަކީ، އެންމެ ފުރަތަމަ ޑެޕިއުޓީ ޕްރޮސިކިއުޓަރ ޖެނެރަލެވެ. އެމަޤާމަށް ޢައްޔަން ކުރެވުނީ 4 ފެބްރުވަރީ 2009 ގައެވެ.

ޕްރޮސިކިއުޓަރ ޖެނެރެލްގެ މަޤާމާ ޙަވާލުވެވަޑައިގަތުމުގެ ކުރިން ޝަމީމުވަނީ ފެމެލީ ޕްރޮޓެކްޝަން އޮތޯރިޓީގެ ބޯޑުގެ ރައީސްކަން ކުރައްވާފައެވެ. މީގެ އިތުރުން، ޙުސައިން ޝަމީމުއަކީ ދިފާއީ ވަކީލެއްގެ ގޮތުގައި މަސައްކަތް ކުރައްވަމުން ގެންދެވި ޤާނޫނީ ވަކީލެކެވެ.

އަލްއުސްތާޛު ޙުސައިން ޝަމީމް ޤާނޫނީ ވަކީލު ކަމުގެ ހުވައި ކުރެއްވީ 2004 ވަނަ އަހަރުއެވެ. ޤާނޫނީ ދާއިރާއިން ޝަމީމް ޚިދުމަތްކުރަން ފައްޓަވާފައިވަނީ، އެޓަރނީ ޖެނެރަލްގެ އޮފީހުގެ އެސިސްޓަންޓް ސްޓޭޓް އެޓަރނީއެއްގެ މަޤާމުގައެވެ. އެމަޤާމުގެ އިތުރުން، އެއޮފީހުގެ ޑެޕިއުޓީ ޑިރެކްޓަރުގެ މަޤާމާއި، ވަޒީފާއާބެހޭ ޓްރައިބިއުނަލުގެ މެންބަރުގެ މަޤާމާއި، ޕްރޮސިކިއުޓަރ ޖެނެރަލްގެ އޮފީހުގެ ސީނިޔަރ އެސިސްޓަންޓް ޕަބްލިކް ޕްރޮސިކިއުޓަރުގެ މަޤާމާއި، ދެފަހަރެއްގެ މަތިން ޑެޕިއުޓީ ޕްރޮސިކިއުޓަރ ޖެނެރަލްގެ މަޤާމު އަދާކުރައްވާފައިވެއެވެ. ޤާނޫނީ ދާއިރާއިން ޝަމީމު ކުރައްވާފައިވާ މުޙިއްމު ބައެއް މަސައްކަތްތަކުގެ ތެރޭގައި 2008 ގައި ޢަމަލުކުރަން ފެށި ދިވެހިރާއްޖޭގެ ޖުމުހޫރިއްޔާގެ ޤާނޫނުއަސާސީ ދިރާސާކޮށް، އެޤާނޫނުއަސާސީ ތަޞްދީޤު ކުރެއްވުމުގެ ކުރިން ރައީސުލްޖުމްހޫރިއްޔާއަށް، އޭރުގެ ބަންޑާރަ ނައިބު ދެއްވި ޤާނޫނީ ލަފާ ތައްޔާރު ކުރެއްވުމުގެ މަސައްކަތް ފާހަގަކޮށްލެވެއެވެ. އޭގެ ފަހުން، މިހާރު ޢަމަލުކުރަމުންގެންދާ ޤާނޫނުލްޢުޤޫބާތަށް ޢަމަލުކުރަން ފެއްޓުމަށްޓަކައި އެޓަރނީ ޖެނެރަލްގެ އޮފީހާއި ޔޫ.އެން.ޑީ.ޕީއާ ގުޅިގެން ހިންގި ޕްރޮޖެކްޓުގެ ލީޑް ކޮންސަލްޓަންޓުގެ މަޤާމު އަދާކުރެއްވިއެވެ. އެމަސައްކަތުގައި، ޤާނޫނުލްޢުޤޫބާތަށް އަހުލުވެރިކުރުމުގެ ގޮތުން ހިންގި ތަމްރީން ޕްރޮގްރާމުތައް ފަރުމާކޮށް ހިންގުމާއި، ޤާނޫނުލްޢުޤޫބާތަށް ގެންނަންޖެހޭ އިޞްލާޙުތައް ގެނައުމާއި، އެޤާނޫނާ ގުޅިގެން ނިއުސްލެޓަރ ތައްޔާރުކުރުންފަދަ ހުރިހާ ކަމެއް ކުރެއްވީ، ޝަމީމްގެ ސީދާ ބެއްލެވުމުގެ ދަށުންނެވެ.

ޙުސައިން ޝަމީމު ފުރަތަމަ ޑިގްރީ ޙާޞިލުކުރައްވާފައިވަނީ، މިޞްރުގެ އަލްއަޒްހަރު ޔުނިވަރސިޓީން، ޝަރީޢަތާއި ޤާނޫނުގެ ދާއިރާއިންނެވެ. އޭގެ ފަހުން، އިނގިރޭސި ވިލާތުގެ ސަރުކާރުން ދެއްވާ ޝިވްނިންގ ސްކޮލަރޝިޕުގައި، 2012 ވަނަ އަހަރު، އިނގިރޭސި ވިލާތުގެ ސަސެކްސް ޔުނިވަރސިޓީން، ކްރިމިނަލް ލޯ އެންޑް ކްރިމިނަލް ޖަސްޓިސްގެ ދާއިރާއިން މާސްޓާރސް ޑިގްރީ ޙާޞިލުކުރައްވާފައިވެއެވެ.`;

function profileDetails(lang) {
  return lang === "dv"
    ? {
        bioTitle: "ތައާރަފް",
        detailTitle: "ޚިދުމަތާއި ލިޔުން",
        cards: [
          { title: "ޕްރޮސިކިއުޓަރ ޖެނެރަލް", text: "ދިވެހިރާއްޖޭގެ ހަތަރުވަނަ ޕްރޮސިކިއުޓަރ ޖެނެރަލް." },
          { title: "ޤާނޫނީ ވަކީލު", text: "ޤާނޫނީ ދާއިރާއިން ދިގު ތަޖުރިބާއެއް ހޯދައިފައިވާ ވަކީލެއް." },
          { title: "ލިޔުން", text: "ޤާނޫނާއި ޢަދުލުއިންސާފާއި އާންމު ކަންތައްތަކާބެހޭ ލިޔުންތައް." }
        ],
        booksEyebrow: "ފޮތްތައް",
        booksTitle: "ނެރޭނެ ފޮތްތައް",
        bookLink: "އިތުރަށް",
        bookFallback: "ކުރިއަށް"
      }
    : {
        bioTitle: "Profile",
        detailTitle: "Work and Writing",
        cards: [
          { title: "Prosecutor General", text: "The fourth Prosecutor General of the Maldives." },
          { title: "Legal Practitioner", text: "A lawyer with long experience across public legal institutions and private practice." },
          { title: "Writing", text: "Articles on law, justice, governance, and public-interest questions." }
        ],
        booksEyebrow: "Books",
        booksTitle: "Forthcoming Books",
        bookLink: "More",
        bookFallback: "Forthcoming"
      };
}

function bookAlt(book, lang) {
  return pickStrict(book.cover?.alt, lang) || pickStrict(book.title, lang);
}

function renderBookCover(book, lang) {
  if (book.cover?.src) {
    return `<figure class="book-cover">
      <img src="${escapeAttr(book.cover.src)}" alt="${escapeAttr(bookAlt(book, lang))}" loading="lazy">
    </figure>`;
  }

  return `<div class="book-cover book-cover-placeholder" aria-hidden="true">
    <span>${escapeHtml(pickStrict(book.title, lang) || "Book")}</span>
  </div>`;
}

function renderBookCard(book, lang, details) {
  const title = pickStrict(book.title, lang);
  const subtitle = pickStrict(book.subtitle, lang);
  const description = pickStrict(book.description, lang);
  const label = book.publicationDate || details.bookFallback;

  return `<article class="book-card">
    ${renderBookCover(book, lang)}
    <div class="book-card-copy">
      <p class="book-meta">${escapeHtml(label)}</p>
      <h3>${escapeHtml(title)}</h3>
      ${subtitle ? `<p class="book-subtitle">${escapeHtml(subtitle)}</p>` : ""}
      ${description ? `<div class="book-description">${richTextToHtml(description)}</div>` : ""}
      ${book.link ? `<a class="text-link" href="${escapeAttr(book.link)}" rel="noreferrer">${escapeHtml(details.bookLink)}</a>` : ""}
    </div>
  </article>`;
}

function renderProfileBooks(books, lang, details) {
  const publishedBooks = books.filter((book) => book.status === "published" && hasBookLanguage(book, lang));
  if (!publishedBooks.length) return "";

  return `<section class="profile-section profile-books">
    <div class="section-heading">
      <p class="eyebrow">${escapeHtml(details.booksEyebrow)}</p>
      <h2>${escapeHtml(details.booksTitle)}</h2>
    </div>
    <div class="book-grid">
      ${publishedBooks.map((book) => renderBookCard(book, lang, details)).join("")}
    </div>
  </section>`;
}

function renderProfilePage({ lang, books = [], currentUrl }) {
  const content =
    lang === "dv"
      ? {
          title: "އަލްއުސްތާޛް ޙުސައިން ޝަމީމު ޕްރޮސިކިއުޓަރ ޖެނެރަލް",
          titleLines: ["އަލްއުސްތާޛް ޙުސައިން ޝަމީމު", "ޕްރޮސިކިއުޓަރ ޖެނެރަލް"],
          description: "ދިވެހިރާއްޖޭގެ ހަތަރުވަނަ ޕްރޮސިކިއުޓަރ ޖެނެރަލް އަލްއުސްތާޛު ޙުސައިން ޝަމީމު.",
          bodyText: PROFILE_BODY_DV,
          imageAlt: "އަލްއުސްތާޛް ޙުސައިން ޝަމީމު"
        }
      : {
          title: "Hussain Shameem",
          titleLines: ["Hussain Shameem"],
          description: "Writer on law, justice, governance, and public issues in the Maldives.",
          bodyText: "This website gathers articles and commentary on legal, social, and public-interest questions affecting the Maldives.\n\nThe aim is to make complex legal and governance issues easier to follow, while keeping the writing grounded in practical public debate.",
          imageAlt: "Hussain Shameem"
        };
  const details = profileDetails(lang);

  const body = `<main class="profile-shell">
    <section class="page-shell profile-grid">
      <div class="profile-main profile-hero-card">
        <img class="profile-photo" src="/assets/profile.png" alt="${escapeAttr(content.imageAlt)}">
        <h1 class="profile-heading">${content.titleLines.map((line, index) => `<span class="${index === 0 ? "profile-name-line" : "profile-role-line"}">${escapeHtml(line)}</span>`).join("")}</h1>
      </div>
      <section class="profile-section">
        <div class="section-heading">
          <p class="eyebrow">${escapeHtml(details.detailTitle)}</p>
          <h2>${escapeHtml(details.bioTitle)}</h2>
        </div>
        <div class="profile-detail-grid">
          ${details.cards
            .map(
              (detail) => `<article class="profile-detail-card">
                <h3>${escapeHtml(detail.title)}</h3>
                <p>${escapeHtml(detail.text)}</p>
              </article>`
            )
            .join("")}
        </div>
      </section>
      <section class="profile-section profile-bio">
        <div class="section-heading">
          <p class="eyebrow">${escapeHtml(details.bioTitle)}</p>
          <h2>${escapeHtml(content.titleLines[0])}</h2>
        </div>
        <div class="article-body">
          ${textToHtml(content.bodyText)}
        </div>
      </section>
      ${renderProfileBooks(books, lang, details)}
    </section>
  </main>`;

  return renderLayout({
    lang,
    title: content.title,
    description: content.description,
    body,
    currentUrl
  });
}

function renderAdminLayout({ title, body, session }) {
  const warning =
    ADMIN_PASSWORD === "change-me-now"
      ? `<div class="admin-warning">Default admin password is active. Set ADMIN_USERNAME, ADMIN_PASSWORD, and SESSION_SECRET before deploying.</div>`
      : "";

  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Admin</title>
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css?v=${ASSET_VERSION}">
  <script defer src="/app.js?v=${ASSET_VERSION}"></script>
</head>
<body class="admin-body">
  <header class="admin-header">
    <a class="brand" href="/admin">
      <span>Admin</span>
    </a>
    <nav class="site-nav" aria-label="Admin">
      ${session ? `<a href="/admin">Articles</a><a href="/admin/books">Books</a>` : ""}
      <a href="/">Public site</a>
      ${
        session
          ? `<form class="inline-form" action="/admin/logout" method="post">
              <input type="hidden" name="csrf" value="${escapeAttr(session.csrf)}">
              <button type="submit" class="link-button">Log out</button>
            </form>`
          : ""
      }
    </nav>
  </header>
  ${warning}
  ${body}
</body>
</html>`;
}

function renderLogin(message = "") {
  const body = `<main class="admin-shell login-shell">
    <section class="admin-panel">
      <p class="eyebrow">Admin / އެޑްމިން</p>
      <h1>Sign in</h1>
      ${message ? `<p class="form-error">${escapeHtml(message)}</p>` : ""}
      <form class="stacked-form" action="/admin/login" method="post">
        <label>
          <span>Username</span>
          <input name="username" autocomplete="username" required>
        </label>
        <label>
          <span>Password</span>
          <input name="password" type="password" autocomplete="current-password" required>
        </label>
        <button class="primary-button" type="submit">Sign in</button>
      </form>
    </section>
  </main>`;

  return renderAdminLayout({ title: "Sign in", body });
}

function statusLabel(article) {
  return article.status === "published" ? "Published" : "Draft";
}

function renderLanguageBadges(article) {
  const badges = [
    hasArticleLanguage(article, "en") ? "en" : "",
    hasArticleLanguage(article, "dv") ? "dh" : ""
  ].filter(Boolean);

  if (!badges.length) return "";
  return `<div class="language-badges">${badges
    .map((badge) => `<span class="language-badge">${escapeHtml(badge)}</span>`)
    .join("")}</div>`;
}

function renderAdminDashboard(articles, session) {
  const rows = articles
    .map(
      (article) => `<tr>
        <td>
          <strong>${escapeHtml(pick(article.title, "dv") || "Untitled")}</strong>
          <span class="article-slug">${escapeHtml(article.slug)}</span>
          ${renderLanguageBadges(article)}
        </td>
        <td>${escapeHtml(formatDate(article.date, "en"))}</td>
        <td>${escapeHtml(statusLabel(article))}${article.featured ? " · Featured" : ""}</td>
        <td class="table-actions">
          <a class="small-button" href="/admin/articles/${encodeURIComponent(article.id)}/edit">Edit</a>
          <form action="/admin/articles/${encodeURIComponent(article.id)}/delete" method="post">
            <input type="hidden" name="csrf" value="${escapeAttr(session.csrf)}">
            <button class="danger-button" type="submit">Delete</button>
          </form>
        </td>
      </tr>`
    )
    .join("");

  const body = `<main class="admin-shell">
    <div class="admin-title-row">
      <div>
        <p class="eyebrow">Publishing</p>
        <h1>Articles</h1>
      </div>
      <a class="primary-button" href="/admin/articles/new">New article</a>
    </div>
    <section class="admin-panel">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Article</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="4">No articles yet.</td></tr>`}</tbody>
      </table>
    </section>
  </main>`;

  return renderAdminLayout({ title: "Articles", body, session });
}

function renderFormatToolbar(targetName) {
  return `<div class="format-toolbar" data-format-toolbar data-target="${escapeAttr(targetName)}" aria-label="Text formatting">
    <button type="button" data-format="bold" title="Bold"><strong>B</strong></button>
    <button type="button" data-format="underline" title="Underline"><u>U</u></button>
    <button type="button" data-format="quote" title="Quote">Quote</button>
    <button type="button" data-format="bullet" title="Bullet list">List</button>
  </div>`;
}

function renderArticleForm({ article, session, error = "" }) {
  const isNew = !article;
  const value = (field, lang) => escapeAttr(article?.[field]?.[lang] || "");
  const scalar = (field, fallback = "") => escapeAttr(article?.[field] || fallback);
  const checked = (field) => (article?.[field] ? " checked" : "");
  const currentImage = article?.image?.src
    ? `<div class="current-image">
        <img src="${escapeAttr(article.image.src)}" alt="">
        <label class="checkbox-row">
          <input name="remove_image" type="checkbox">
          <span>Remove current image</span>
        </label>
      </div>`
    : "";
  const body = `<main class="admin-shell">
    <div class="admin-title-row">
      <div>
        <p class="eyebrow">${isNew ? "New" : "Edit"}</p>
        <h1>${isNew ? "New article" : "Edit article"}</h1>
      </div>
      <a class="small-button" href="/admin">Back</a>
    </div>
    <section class="admin-panel">
      ${error ? `<p class="form-error">${escapeHtml(error)}</p>` : ""}
      <form class="article-form" action="/admin/articles/save" method="post" enctype="multipart/form-data">
        <input type="hidden" name="csrf" value="${escapeAttr(session.csrf)}">
        <input type="hidden" name="id" value="${scalar("id")}">

        <div class="form-grid">
          <label>
            <span>Date</span>
            <input name="date" type="date" value="${scalar("date", new Date().toISOString().slice(0, 10))}" required>
          </label>
          <label>
            <span>Slug</span>
            <input name="slug" value="${scalar("slug")}" placeholder="auto-generated-if-empty">
          </label>
          <label>
            <span>Status</span>
            <select name="status">
              <option value="draft"${article?.status !== "published" ? " selected" : ""}>Draft</option>
              <option value="published"${article?.status === "published" ? " selected" : ""}>Published</option>
            </select>
          </label>
          <label class="checkbox-row">
            <input name="featured" type="checkbox"${checked("featured")}>
            <span>Featured on homepage</span>
          </label>
        </div>

        <div class="language-columns">
          <fieldset>
            <legend>Dhivehi content</legend>
            <label>
              <span>Title / ސުރުޚީ</span>
              <input name="title_dv" dir="rtl" value="${value("title", "dv")}" required>
            </label>
            <label>
              <span>Excerpt / ޚުލާސާ</span>
              <textarea name="excerpt_dv" dir="rtl" rows="4">${escapeHtml(article?.excerpt?.dv || "")}</textarea>
            </label>
            <label>
              <span>Body / ލިޔުން</span>
              ${renderFormatToolbar("body_dv")}
              <textarea name="body_dv" dir="rtl" rows="14" required>${escapeHtml(article?.body?.dv || "")}</textarea>
            </label>
          </fieldset>

          <fieldset>
            <legend>English content</legend>
            <label>
              <span>Title</span>
              <input name="title_en" value="${value("title", "en")}">
            </label>
            <label>
              <span>Excerpt</span>
              <textarea name="excerpt_en" rows="4">${escapeHtml(article?.excerpt?.en || "")}</textarea>
            </label>
            <label>
              <span>Body</span>
              ${renderFormatToolbar("body_en")}
              <textarea name="body_en" rows="14">${escapeHtml(article?.body?.en || "")}</textarea>
            </label>
          </fieldset>
        </div>

        <div class="form-grid">
          <label>
            <span>Dhivehi tags</span>
            <input name="tags_dv" dir="rtl" value="${escapeAttr(getArticleTags(article, "dv").join(", "))}" placeholder="ޤާނޫނު, މުޖުތަމަޢު">
          </label>
          <label>
            <span>English tags</span>
            <input name="tags_en" value="${escapeAttr(getArticleTags(article, "en").join(", "))}" placeholder="law, society, justice">
          </label>
        </div>

        <fieldset class="image-upload-field">
          <legend>Article image</legend>
          ${currentImage}
          <label>
            <span>Upload image</span>
            <input name="image" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png">
          </label>
          <p class="field-help">JPG or PNG only. Maximum file size: 2 MB.</p>
          <div class="form-grid">
            <label>
              <span>Dhivehi alt text</span>
              <input name="image_alt_dv" dir="rtl" value="${escapeAttr(article?.image?.alt?.dv || "")}">
            </label>
            <label>
              <span>English alt text</span>
              <input name="image_alt_en" value="${escapeAttr(article?.image?.alt?.en || "")}">
            </label>
          </div>
        </fieldset>

        <div class="form-actions">
          <button class="primary-button" type="submit">Save article</button>
          <a class="small-button" href="/admin">Cancel</a>
        </div>
      </form>
    </section>
  </main>`;

  return renderAdminLayout({ title: isNew ? "New article" : "Edit article", body, session });
}

function renderBookLanguageBadges(book) {
  const badges = [
    hasBookLanguage(book, "en") ? "en" : "",
    hasBookLanguage(book, "dv") ? "dh" : ""
  ].filter(Boolean);

  if (!badges.length) return "";
  return `<div class="language-badges">${badges
    .map((badge) => `<span class="language-badge">${escapeHtml(badge)}</span>`)
    .join("")}</div>`;
}

function renderAdminBooksDashboard(books, session) {
  const rows = books
    .map(
      (book) => `<tr>
        <td>
          <strong>${escapeHtml(pick(book.title, "dv") || "Untitled book")}</strong>
          <span class="article-slug">${escapeHtml(book.slug)}</span>
          ${renderBookLanguageBadges(book)}
        </td>
        <td>${escapeHtml(book.publicationDate || "Forthcoming")}</td>
        <td>${escapeHtml(statusLabel(book))}</td>
        <td class="table-actions">
          <a class="small-button" href="/admin/books/${encodeURIComponent(book.id)}/edit">Edit</a>
          <form action="/admin/books/${encodeURIComponent(book.id)}/delete" method="post">
            <input type="hidden" name="csrf" value="${escapeAttr(session.csrf)}">
            <button class="danger-button" type="submit">Delete</button>
          </form>
        </td>
      </tr>`
    )
    .join("");

  const body = `<main class="admin-shell">
    <div class="admin-title-row">
      <div>
        <p class="eyebrow">Profile</p>
        <h1>Books</h1>
      </div>
      <a class="primary-button" href="/admin/books/new">New book</a>
    </div>
    <section class="admin-panel">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Book</th>
            <th>Publication</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="4">No books yet.</td></tr>`}</tbody>
      </table>
    </section>
  </main>`;

  return renderAdminLayout({ title: "Books", body, session });
}

function renderBookForm({ book, session, error = "" }) {
  const isNew = !book;
  const value = (field, lang) => escapeAttr(book?.[field]?.[lang] || "");
  const scalar = (field, fallback = "") => escapeAttr(book?.[field] ?? fallback);
  const currentCover = book?.cover?.src
    ? `<div class="current-image">
        <img src="${escapeAttr(book.cover.src)}" alt="">
        <label class="checkbox-row">
          <input name="remove_cover" type="checkbox">
          <span>Remove current cover</span>
        </label>
      </div>`
    : "";

  const body = `<main class="admin-shell">
    <div class="admin-title-row">
      <div>
        <p class="eyebrow">${isNew ? "New" : "Edit"}</p>
        <h1>${isNew ? "New book" : "Edit book"}</h1>
      </div>
      <a class="small-button" href="/admin/books">Back</a>
    </div>
    <section class="admin-panel">
      ${error ? `<p class="form-error">${escapeHtml(error)}</p>` : ""}
      <form class="article-form" action="/admin/books/save" method="post" enctype="multipart/form-data">
        <input type="hidden" name="csrf" value="${escapeAttr(session.csrf)}">
        <input type="hidden" name="id" value="${scalar("id")}">

        <div class="form-grid">
          <label>
            <span>Slug</span>
            <input name="slug" value="${scalar("slug")}" placeholder="auto-generated-if-empty">
          </label>
          <label>
            <span>Status</span>
            <select name="status">
              <option value="draft"${book?.status !== "published" ? " selected" : ""}>Draft</option>
              <option value="published"${book?.status === "published" ? " selected" : ""}>Published</option>
            </select>
          </label>
          <label>
            <span>Publication note</span>
            <input name="publication_date" value="${scalar("publicationDate")}" placeholder="Forthcoming / 2026">
          </label>
          <label>
            <span>Display order</span>
            <input name="order" type="number" step="1" value="${scalar("order", 0)}">
          </label>
        </div>

        <label>
          <span>External link</span>
          <input name="link" type="url" value="${scalar("link")}" placeholder="https://...">
        </label>

        <div class="language-columns">
          <fieldset>
            <legend>Dhivehi book content</legend>
            <label>
              <span>Title</span>
              <input name="title_dv" dir="rtl" value="${value("title", "dv")}" required>
            </label>
            <label>
              <span>Subtitle</span>
              <input name="subtitle_dv" dir="rtl" value="${value("subtitle", "dv")}">
            </label>
            <label>
              <span>Description</span>
              ${renderFormatToolbar("description_dv")}
              <textarea name="description_dv" dir="rtl" rows="8">${escapeHtml(book?.description?.dv || "")}</textarea>
            </label>
          </fieldset>

          <fieldset>
            <legend>English book content</legend>
            <label>
              <span>Title</span>
              <input name="title_en" value="${value("title", "en")}">
            </label>
            <label>
              <span>Subtitle</span>
              <input name="subtitle_en" value="${value("subtitle", "en")}">
            </label>
            <label>
              <span>Description</span>
              ${renderFormatToolbar("description_en")}
              <textarea name="description_en" rows="8">${escapeHtml(book?.description?.en || "")}</textarea>
            </label>
          </fieldset>
        </div>

        <fieldset class="image-upload-field">
          <legend>Book cover</legend>
          ${currentCover}
          <label>
            <span>Upload cover</span>
            <input name="cover" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png">
          </label>
          <p class="field-help">JPG or PNG only. Maximum file size: 2 MB.</p>
          <div class="form-grid">
            <label>
              <span>Dhivehi alt text</span>
              <input name="cover_alt_dv" dir="rtl" value="${escapeAttr(book?.cover?.alt?.dv || "")}">
            </label>
            <label>
              <span>English alt text</span>
              <input name="cover_alt_en" value="${escapeAttr(book?.cover?.alt?.en || "")}">
            </label>
          </div>
        </fieldset>

        <div class="form-actions">
          <button class="primary-button" type="submit">Save book</button>
          <a class="small-button" href="/admin/books">Cancel</a>
        </div>
      </form>
    </section>
  </main>`;

  return renderAdminLayout({ title: isNew ? "New book" : "Edit book", body, session });
}

function validateCsrf(form, session) {
  return session && form.get("csrf") === session.csrf;
}

function hasPngSignature(buffer) {
  return (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  );
}

function hasJpegSignature(buffer) {
  return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

function validateArticleImage(file, label = "Article image") {
  if (!file || !file.filename || file.buffer.length === 0) return null;

  const extension = path.extname(file.filename).toLowerCase();
  const allowedExtensions = ALLOWED_IMAGE_TYPES.get(file.contentType);

  if (!allowedExtensions || !allowedExtensions.includes(extension)) {
    throw Object.assign(new Error(`${label} must be a JPG or PNG file.`), { statusCode: 400 });
  }

  if (file.buffer.length > MAX_IMAGE_SIZE) {
    throw Object.assign(new Error(`${label} must be 2 MB or smaller.`), { statusCode: 400 });
  }

  const validSignature =
    file.contentType === "image/png" ? hasPngSignature(file.buffer) : hasJpegSignature(file.buffer);
  if (!validSignature) {
    throw Object.assign(new Error(`${label} content does not match the selected file type.`), { statusCode: 400 });
  }

  return extension === ".jpeg" ? ".jpg" : extension;
}

async function storeArticleImage(file) {
  const extension = validateArticleImage(file);
  if (!extension) return null;

  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;
  await fsp.writeFile(path.join(UPLOADS_DIR, filename), file.buffer);

  return {
    src: `/uploads/${filename}`,
    filename: file.filename,
    mime: file.contentType,
    size: file.buffer.length,
    uploadedAt: new Date().toISOString(),
    alt: {
      dv: "",
      en: ""
    }
  };
}

async function storeBookCover(file) {
  const extension = validateArticleImage(file, "Book cover");
  if (!extension) return null;

  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  const filename = `book-${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;
  await fsp.writeFile(path.join(UPLOADS_DIR, filename), file.buffer);

  return {
    src: `/uploads/${filename}`,
    filename: file.filename,
    mime: file.contentType,
    size: file.buffer.length,
    uploadedAt: new Date().toISOString(),
    alt: {
      dv: "",
      en: ""
    }
  };
}

async function removeStoredImage(image) {
  if (!image?.src || !image.src.startsWith("/uploads/")) return;

  const relative = image.src.replace(/^\/uploads\/+/, "");
  const filePath = path.normalize(path.join(UPLOADS_DIR, relative));
  const isInsideUploads = !path.relative(UPLOADS_DIR, filePath).startsWith("..");
  if (!isInsideUploads) return;

  await fsp.unlink(filePath).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

async function makeArticleFromForm(form, articles) {
  const now = new Date().toISOString();
  const id = form.get("id") || crypto.randomUUID();
  const existing = articles.find((article) => article.id === id);
  const titleDv = String(form.get("title_dv") || "").trim();
  const bodyDv = String(form.get("body_dv") || "").trim();

  if (!titleDv || !bodyDv) {
    throw Object.assign(new Error("Dhivehi title and body are required."), { statusCode: 400 });
  }

  const requestedSlug = String(form.get("slug") || "").trim();
  const titleEn = String(form.get("title_en") || "").trim();
  const slugBase = requestedSlug || titleEn || titleDv || id;
  let image = existing?.image || null;
  const uploadedImage = await storeArticleImage(form.file("image"));

  if (form.get("remove_image") === "on" || uploadedImage) {
    await removeStoredImage(image);
    image = null;
  }

  if (uploadedImage) {
    image = uploadedImage;
  }

  if (image) {
    image = {
      ...image,
      alt: {
        dv: String(form.get("image_alt_dv") || "").trim(),
        en: String(form.get("image_alt_en") || "").trim()
      }
    };
  }

  return {
    id,
    slug: uniqueSlug(slugBase, articles, id),
    status: form.get("status") === "published" ? "published" : "draft",
    featured: form.get("featured") === "on",
    date: String(form.get("date") || new Date().toISOString().slice(0, 10)),
    tags: {
      dv: parseTags(form.get("tags_dv") ?? form.get("tags")),
      en: parseTags(form.get("tags_en"))
    },
    title: {
      dv: titleDv,
      en: titleEn
    },
    excerpt: {
      dv: String(form.get("excerpt_dv") || "").trim(),
      en: String(form.get("excerpt_en") || "").trim()
    },
    body: {
      dv: bodyDv,
      en: String(form.get("body_en") || "").trim()
    },
    image,
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };
}

async function makeBookFromForm(form, books) {
  const now = new Date().toISOString();
  const id = form.get("id") || crypto.randomUUID();
  const existing = books.find((book) => book.id === id);
  const titleDv = String(form.get("title_dv") || "").trim();

  if (!titleDv) {
    throw Object.assign(new Error("Dhivehi book title is required."), { statusCode: 400 });
  }

  const requestedSlug = String(form.get("slug") || "").trim();
  const titleEn = String(form.get("title_en") || "").trim();
  const slugBase = requestedSlug || titleEn || titleDv || id;
  let cover = existing?.cover || null;
  const uploadedCover = await storeBookCover(form.file("cover"));

  if (form.get("remove_cover") === "on" || uploadedCover) {
    await removeStoredImage(cover);
    cover = null;
  }

  if (uploadedCover) {
    cover = uploadedCover;
  }

  if (cover) {
    cover = {
      ...cover,
      alt: {
        dv: String(form.get("cover_alt_dv") || "").trim(),
        en: String(form.get("cover_alt_en") || "").trim()
      }
    };
  }

  return {
    id,
    slug: uniqueSlug(slugBase, books, id),
    status: form.get("status") === "published" ? "published" : "draft",
    publicationDate: String(form.get("publication_date") || "").trim(),
    order: Number.parseInt(String(form.get("order") || "0"), 10) || 0,
    link: String(form.get("link") || "").trim(),
    title: {
      dv: titleDv,
      en: titleEn
    },
    subtitle: {
      dv: String(form.get("subtitle_dv") || "").trim(),
      en: String(form.get("subtitle_en") || "").trim()
    },
    description: {
      dv: String(form.get("description_dv") || "").trim(),
      en: String(form.get("description_en") || "").trim()
    },
    cover,
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };
}

async function handleAdmin(req, res, url) {
  const session = isAdmin(req);

  if (req.method === "GET" && url.pathname === "/admin/login") {
    if (session) return redirect(res, "/admin");
    return send(res, 200, renderLogin());
  }

  if (req.method === "POST" && url.pathname === "/admin/login") {
    const form = await readForm(req);
    const username = String(form.get("username") || "");
    const password = String(form.get("password") || "");
    const ok = secureEqual(username, ADMIN_USERNAME) && secureEqual(password, ADMIN_PASSWORD);

    if (!ok) return send(res, 401, renderLogin("Username or password is incorrect."));
    return redirect(res, "/admin", { "Set-Cookie": createSessionCookie(username) });
  }

  if (!session) return redirect(res, "/admin/login");

  if (req.method === "POST" && url.pathname === "/admin/logout") {
    const form = await readForm(req);
    if (!validateCsrf(form, session)) return send(res, 403, "Invalid session token.", "text/plain; charset=utf-8");
    return redirect(res, "/", { "Set-Cookie": clearSessionCookie() });
  }

  if (req.method === "GET" && url.pathname === "/admin") {
    const articles = await loadArticles();
    return send(res, 200, renderAdminDashboard(articles, session));
  }

  if (req.method === "GET" && url.pathname === "/admin/books") {
    const books = await loadBooks();
    return send(res, 200, renderAdminBooksDashboard(books, session));
  }

  if (req.method === "GET" && url.pathname === "/admin/books/new") {
    return send(res, 200, renderBookForm({ session }));
  }

  const bookEditMatch = url.pathname.match(/^\/admin\/books\/([^/]+)\/edit$/);
  if (req.method === "GET" && bookEditMatch) {
    const books = await loadBooks();
    const book = books.find((item) => item.id === decodeURIComponent(bookEditMatch[1]));
    if (!book) return notFound(res, "en");
    return send(res, 200, renderBookForm({ book, session }));
  }

  if (req.method === "POST" && url.pathname === "/admin/books/save") {
    const form = await readForm(req);
    if (!validateCsrf(form, session)) return send(res, 403, "Invalid session token.", "text/plain; charset=utf-8");

    const books = await loadBooks();
    let book;
    try {
      book = await makeBookFromForm(form, books);
    } catch (error) {
      if (error.statusCode === 400) {
        return send(res, 400, renderBookForm({ book: null, session, error: error.message }));
      }
      throw error;
    }

    const existingIndex = books.findIndex((item) => item.id === book.id);
    if (existingIndex === -1) books.push(book);
    else books[existingIndex] = book;

    await saveBooks(books);
    return redirect(res, "/admin/books");
  }

  const bookDeleteMatch = url.pathname.match(/^\/admin\/books\/([^/]+)\/delete$/);
  if (req.method === "POST" && bookDeleteMatch) {
    const form = await readForm(req);
    if (!validateCsrf(form, session)) return send(res, 403, "Invalid session token.", "text/plain; charset=utf-8");

    const id = decodeURIComponent(bookDeleteMatch[1]);
    const books = await loadBooks();
    const book = books.find((item) => item.id === id);
    await removeStoredImage(book?.cover);
    await saveBooks(books.filter((item) => item.id !== id));
    return redirect(res, "/admin/books");
  }

  if (req.method === "GET" && url.pathname === "/admin/articles/new") {
    return send(res, 200, renderArticleForm({ session }));
  }

  const editMatch = url.pathname.match(/^\/admin\/articles\/([^/]+)\/edit$/);
  if (req.method === "GET" && editMatch) {
    const articles = await loadArticles();
    const article = articles.find((item) => item.id === decodeURIComponent(editMatch[1]));
    if (!article) return notFound(res, "en");
    return send(res, 200, renderArticleForm({ article, session }));
  }

  if (req.method === "POST" && url.pathname === "/admin/articles/save") {
    const form = await readForm(req);
    if (!validateCsrf(form, session)) return send(res, 403, "Invalid session token.", "text/plain; charset=utf-8");

    const articles = await loadArticles();
    let article;
    try {
      article = await makeArticleFromForm(form, articles);
    } catch (error) {
      if (error.statusCode === 400) {
        return send(res, 400, renderArticleForm({ article: null, session, error: error.message }));
      }
      throw error;
    }

    const existingIndex = articles.findIndex((item) => item.id === article.id);
    if (existingIndex === -1) articles.push(article);
    else articles[existingIndex] = article;

    await saveArticles(articles);
    return redirect(res, "/admin");
  }

  const deleteMatch = url.pathname.match(/^\/admin\/articles\/([^/]+)\/delete$/);
  if (req.method === "POST" && deleteMatch) {
    const form = await readForm(req);
    if (!validateCsrf(form, session)) return send(res, 403, "Invalid session token.", "text/plain; charset=utf-8");

    const id = decodeURIComponent(deleteMatch[1]);
    const articles = await loadArticles();
    const article = articles.find((item) => item.id === id);
    await removeStoredImage(article?.image);
    await saveArticles(articles.filter((item) => item.id !== id));
    return redirect(res, "/admin");
  }

  return notFound(res, "en");
}

async function handlePublic(req, res, url) {
  const isEnglish = url.pathname === "/en" || url.pathname.startsWith("/en/");
  const lang = isEnglish ? "en" : "dv";
  const pathname = isEnglish ? url.pathname.replace(/^\/en/, "") || "/" : url.pathname;
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const articles = await loadArticles();
  const books = await loadBooks();

  if (req.method !== "GET") {
    return send(res, 405, "Method not allowed.", "text/plain; charset=utf-8", { Allow: "GET" });
  }

  if (normalizedPath === "/") {
    const query = String(url.searchParams.get("q") || "").trim();
    const selectedTag = String(url.searchParams.get("tag") || "").trim();
    const page = url.searchParams.get("page");
    return send(
      res,
      200,
      renderHome({
        lang,
        articles,
        query,
        selectedTag,
        page,
        currentUrl: `${url.pathname}${url.search}`
      })
    );
  }

  if (normalizedPath === "/profile") {
    return send(
      res,
      200,
      renderProfilePage({
        lang,
        books,
        currentUrl: `${url.pathname}${url.search}`
      })
    );
  }

  const articleMatch = normalizedPath.match(/^\/articles\/([^/]+)$/);
  if (articleMatch) {
    const slug = decodeURIComponent(articleMatch[1]);
    const article = articles.find(
      (item) => item.slug === slug && item.status === "published" && hasArticleLanguage(item, lang)
    );
    if (!article) return notFound(res, lang);
    return send(
      res,
      200,
      renderArticlePage({
        lang,
        article,
        currentUrl: `${url.pathname}${url.search}`
      })
    );
  }

  return notFound(res, lang);
}

async function handleRequest(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname.startsWith("/uploads/")) {
      return await serveUpload(req, res, pathname);
    }

    if (
      pathname.startsWith("/assets/") ||
      pathname === "/styles.css" ||
      pathname === "/app.js"
    ) {
      return await serveStatic(req, res, pathname);
    }

    if (pathname.startsWith("/admin")) {
      return await handleAdmin(req, res, url);
    }

    return await handlePublic(req, res, url);
  } catch (error) {
    const status = error.statusCode || 500;
    const message = status === 500 ? "Internal server error." : error.message;
    if (status === 500) console.error(error);
    send(res, status, message, "text/plain; charset=utf-8");
  }
}

async function start() {
  await ensureData();
  const server = http.createServer(handleRequest);
  server.listen(PORT, () => {
    const address = server.address();
    const actualPort = typeof address === "object" ? address.port : PORT;
    console.log(`Hushameem CMS running at http://localhost:${actualPort}`);
  });
}

if (require.main === module) {
  start();
}

module.exports = {
  handleRequest,
  ensureData,
  seedArticles,
  seedBooks,
  searchArticles,
  richTextToHtml,
  slugify,
  uniqueSlug
};
