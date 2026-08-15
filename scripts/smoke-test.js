const fs = require("fs/promises");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const root = path.resolve(__dirname, "..");

async function waitForServer(child) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Server did not start in time.")), 8000);

    child.stdout.on("data", (chunk) => {
      const text = chunk.toString();
      const match = text.match(/http:\/\/localhost:(\d+)/);
      if (match) {
        clearTimeout(timeout);
        resolve(Number(match[1]));
      }
    });

    child.stderr.on("data", (chunk) => {
      process.stderr.write(chunk);
    });

    child.on("exit", (code) => {
      reject(new Error(`Server exited before start with code ${code}.`));
    });
  });
}

async function expectOk(response, label) {
  if (!response.ok) {
    throw new Error(`${label} failed with HTTP ${response.status}`);
  }
  return response.text();
}

async function expectStatus(response, status, label) {
  if (response.status !== status) {
    throw new Error(`${label} expected HTTP ${status} but got ${response.status}.`);
  }
}

async function main() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "hushameem-cms-"));
  const child = spawn(process.execPath, ["server.js"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: "0",
      DATA_DIR: dataDir,
      ADMIN_USERNAME: "admin",
      ADMIN_PASSWORD: "test-password",
      SESSION_SECRET: "test-session-secret"
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  try {
    const port = await waitForServer(child);
    const base = `http://localhost:${port}`;
    const articlesPath = path.join(dataDir, "articles.json");
    const seededArticles = JSON.parse(await fs.readFile(articlesPath, "utf8"));
    seededArticles.unshift(
      {
        id: "dhivehi-only-smoke-test",
        slug: "dhivehi-only-smoke-test",
        status: "published",
        featured: false,
        date: "2026-06-26",
        tags: { dv: ["language"], en: [] },
        title: { dv: "Dhivehi only smoke test", en: "" },
        excerpt: { dv: "Visible only on the Dhivehi side.", en: "" },
        body: { dv: "This article should not appear on the English site.", en: "" },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "english-only-smoke-test",
        slug: "english-only-smoke-test",
        status: "published",
        featured: false,
        date: "2026-06-25",
        tags: { dv: [], en: ["language"] },
        title: { dv: "", en: "English only smoke test" },
        excerpt: { dv: "", en: "Visible only on the English side." },
        body: { dv: "", en: "This article should not appear on the Dhivehi site." },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    );
    await fs.writeFile(articlesPath, `${JSON.stringify(seededArticles, null, 2)}\n`, "utf8");

    const home = await expectOk(await fetch(`${base}/`), "Dhivehi homepage");
    if (!home.includes("dhivehi-only-smoke-test")) throw new Error("Dhivehi-only article missing from Dhivehi homepage.");
    if (home.includes("english-only-smoke-test")) throw new Error("English-only article leaked into Dhivehi homepage.");
    if (!home.includes("ލިޔުންތައް")) throw new Error("Dhivehi homepage text missing.");

    const english = await expectOk(await fetch(`${base}/en`), "English homepage");
    if (!english.includes("english-only-smoke-test")) throw new Error("English-only article missing from English homepage.");
    if (english.includes("dhivehi-only-smoke-test")) throw new Error("Dhivehi-only article leaked into English homepage.");
    if (!english.includes("Articles")) throw new Error("English homepage text missing.");

    await expectStatus(await fetch(`${base}/en/articles/dhivehi-only-smoke-test`), 404, "Dhivehi-only English article route");
    await expectStatus(await fetch(`${base}/articles/english-only-smoke-test`), 404, "English-only Dhivehi article route");

    const search = await expectOk(await fetch(`${base}/?q=corruption`), "Search");
    if (!search.includes("acc-corruption-reform")) throw new Error("Search result missing seeded article.");

    const tagFiltered = await expectOk(await fetch(`${base}/?tag=language`), "Tag filter");
    if (!tagFiltered.includes("dhivehi-only-smoke-test")) throw new Error("Tag filter missing matching article.");
    if (tagFiltered.includes("english-only-smoke-test")) throw new Error("English-only tag leaked into Dhivehi tag filter.");
    if (!tagFiltered.includes("tag-filter-bar")) throw new Error("Tag filter bar missing from homepage.");

    const englishTagFiltered = await expectOk(await fetch(`${base}/en?tag=language`), "English tag filter");
    if (!englishTagFiltered.includes("english-only-smoke-test")) throw new Error("English tag filter missing matching article.");
    if (englishTagFiltered.includes("dhivehi-only-smoke-test")) throw new Error("Dhivehi-only tag leaked into English tag filter.");

    const article = await expectOk(await fetch(`${base}/articles/ban-gambling`), "Article page");
    if (!article.includes("ޖުވާކުޅުން")) throw new Error("Article page content missing.");

    const profile = await expectOk(await fetch(`${base}/profile`), "Profile page");
    if (!profile.includes("އަލްއުސްތާޛް ޙުސައިން ޝަމީމު") || !profile.includes("ޕްރޮސިކިއުޓަރ ޖެނެރަލް")) {
      throw new Error("Profile page content missing.");
    }
    if (profile.includes("ލިޔުންތެރި") || profile.includes("profile-aside")) {
      throw new Error("Profile page still includes removed content.");
    }
    if (!profile.includes("/assets/profile.png")) throw new Error("Profile image missing.");

    const loginPage = await expectOk(await fetch(`${base}/admin/login`), "Login page");
    if (!loginPage.includes("Sign in")) throw new Error("Login page missing.");

    const login = await fetch(`${base}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username: "admin", password: "test-password" }),
      redirect: "manual"
    });
    if (login.status !== 303 || !login.headers.get("set-cookie")) {
      throw new Error("Admin login did not create a session.");
    }

    const cookie = login.headers.get("set-cookie").split(";")[0];
    const admin = await expectOk(
      await fetch(`${base}/admin`, {
        headers: { Cookie: cookie }
      }),
      "Admin dashboard"
    );
    const csrf = admin.match(/name="csrf" value="([^"]+)"/)?.[1];
    if (!csrf) throw new Error("Admin CSRF token missing.");

    const booksAdmin = await expectOk(
      await fetch(`${base}/admin/books`, {
        headers: { Cookie: cookie }
      }),
      "Books admin dashboard"
    );
    if (!booksAdmin.includes("New book")) throw new Error("Books admin dashboard missing.");

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lxS9VwAAAABJRU5ErkJggg==",
      "base64"
    );
    const form = new FormData();
    form.append("csrf", csrf);
    form.append("id", "");
    form.append("date", "2026-06-24");
    form.append("slug", "image-upload-smoke-test");
    form.append("status", "published");
    form.append("title_dv", "ފޮޓޯ ޓެސްޓް");
    form.append("excerpt_dv", "ފޮޓޯ ޓެސްޓް ޚުލާސާ");
    form.append("body_dv", "Formatted **bold** and ++underlined++ text.\n\n> Quoted line\n\n- First point\n- Second point");
    form.append("title_en", "Image upload smoke test");
    form.append("excerpt_en", "Image upload excerpt");
    form.append("body_en", "Image upload body.");
    form.append("tags_dv", "test-dv");
    form.append("tags_en", "test-en");
    form.append("image_alt_dv", "ޓެސްޓް ފޮޓޯ");
    form.append("image_alt_en", "Test image");
    form.append("image", new Blob([png], { type: "image/png" }), "test.png");

    const saved = await fetch(`${base}/admin/articles/save`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: form,
      redirect: "manual"
    });
    if (saved.status !== 303) throw new Error(`Image article save failed with HTTP ${saved.status}.`);

    const uploadedArticle = await expectOk(
      await fetch(`${base}/articles/image-upload-smoke-test`),
      "Uploaded image article"
    );
    if (!uploadedArticle.includes("<strong>bold</strong>")) throw new Error("Bold formatting was not rendered.");
    if (!uploadedArticle.includes("<u>underlined</u>")) throw new Error("Underline formatting was not rendered.");
    if (!uploadedArticle.includes("<blockquote>")) throw new Error("Quote formatting was not rendered.");
    if (!uploadedArticle.includes("<li>First point</li>")) throw new Error("Bullet formatting was not rendered.");
    const uploadPath = uploadedArticle.match(/src="(\/uploads\/[^"]+\.png)"/)?.[1];
    if (!uploadPath) throw new Error("Uploaded image was not rendered on the article page.");

    const uploadedImage = await fetch(`${base}${uploadPath}`);
    if (!uploadedImage.ok || !uploadedImage.headers.get("content-type")?.startsWith("image/png")) {
      throw new Error("Uploaded image was not served correctly.");
    }

    const bookForm = new FormData();
    bookForm.append("csrf", csrf);
    bookForm.append("id", "");
    bookForm.append("slug", "smoke-test-book");
    bookForm.append("status", "published");
    bookForm.append("publication_date", "Forthcoming");
    bookForm.append("order", "1");
    bookForm.append("link", "https://example.com/book");
    bookForm.append("title_dv", "Smoke test book");
    bookForm.append("subtitle_dv", "Book subtitle");
    bookForm.append("description_dv", "Book **description**.");
    bookForm.append("title_en", "");
    bookForm.append("subtitle_en", "");
    bookForm.append("description_en", "");
    bookForm.append("cover_alt_dv", "Book cover");
    bookForm.append("cover_alt_en", "");
    bookForm.append("cover", new Blob([png], { type: "image/png" }), "book.png");

    const savedBook = await fetch(`${base}/admin/books/save`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: bookForm,
      redirect: "manual"
    });
    if (savedBook.status !== 303) throw new Error(`Book save failed with HTTP ${savedBook.status}.`);

    const profileWithBook = await expectOk(await fetch(`${base}/profile`), "Profile page with book");
    if (!profileWithBook.includes("Smoke test book")) throw new Error("Published book missing from profile.");
    if (!profileWithBook.includes("book-card")) throw new Error("Book card markup missing from profile.");

    console.log("Smoke test passed.");
  } finally {
    child.kill();
    await fs.rm(dataDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
