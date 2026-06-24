# Hushameem Lightweight CMS

A zero-dependency Node.js rebuild for `hushameem.com`: Dhivehi-first public article pages, English versions, search, and an admin publishing backend at `/admin/login`.

## Run Locally

No package install is required.

```powershell
node server.js
```

If Node is not on your PATH in the Codex desktop workspace, use the bundled runtime:

```powershell
& 'C:\Users\achme\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' server.js
```

Then open:

- Public site: `http://localhost:3000/`
- English site: `http://localhost:3000/en`
- Writer profile: `http://localhost:3000/profile`
- Admin login: `http://localhost:3000/admin/login`

## Run With Docker

Docker is the easiest option when local Node setup is awkward. Copy `.env.example` to `.env`, change the credentials, then start the app:

```powershell
copy .env.example .env
docker compose up --build
```

Then open:

- Public site: `http://localhost:8080/`
- English site: `http://localhost:8080/en`
- Writer profile: `http://localhost:8080/profile`
- Admin login: `http://localhost:8080/admin/login`

Compose maps `./data` into the container, so articles created in the admin panel stay in `data/articles.json` even after the container is rebuilt. Change `HOST_PORT` in `.env` if `8080` is already busy.

To stop it:

```powershell
docker compose down
```

## Staging

The project includes a Render Blueprint in `render.yaml` for a Docker-based staging service with a persistent disk for CMS content. See `docs/STAGING_RENDER.md` for the handoff steps.

## Admin Login

For local preview:

- Username: `admin`
- Password: `change-me-now`

Before deployment, set these environment variables:

```powershell
$env:ADMIN_USERNAME='your-user'
$env:ADMIN_PASSWORD='a-long-private-password'
$env:SESSION_SECRET='a-long-random-secret'
node server.js
```

With Docker, set the same values in `.env`.

## Content Model

Articles live in `data/articles.json`. Each article has:

- `title.dv`, `excerpt.dv`, `body.dv` for Dhivehi
- `title.en`, `excerpt.en`, `body.en` for English
- `status` as `draft` or `published`
- `featured` for the homepage lead article
- `tags` for search
- optional article image, uploaded from admin as JPG or PNG only, max 2 MB

The admin panel can create, edit, publish, unpublish, feature, and delete articles.
Uploaded article images are stored in `data/uploads`.

## Smoke Test

```powershell
node scripts/smoke-test.js
```

The test starts the server on a temporary port, checks Dhivehi and English pages, checks the profile page, checks search, opens an article, verifies admin login, and saves an article with a PNG image upload.
