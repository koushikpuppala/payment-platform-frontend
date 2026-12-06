# Next.js Template

A small Next.js app that shows how this project is organised, with a complete working example (Notes) that talks to the NestJS backend. Click **Use this template** on GitHub to start your own copy.

It pairs with [nestjs-template](https://github.com/koushikpuppala/nestjs-template), which provides the API.

## What is included

- Next.js 16 (App Router, Cache Components), React 19, Tailwind 4
- A Notes page: list, add, edit and delete, through server actions
- zod validation in the browser and again on the server
- A form reducer, a toast context, and a small API client
- `GET /api/health` liveness route
- Biome, Vitest and Testing Library
- A Dockerfile (Next.js standalone output) and GitHub Actions for tests, CodeQL and more
- `AGENTS.md` for AI coding tools, with `CLAUDE.md` pointing to it

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open <http://localhost:3000>. The home page lists what each folder is for. The Notes page needs the backend:

1. Start [nestjs-template](https://github.com/koushikpuppala/nestjs-template) (it listens on port 8080).
2. Check `BACKEND_URL` in `.env.local` points at it (the default does).
3. Open <http://localhost:3000/notes>.

If the backend is not running, the page says so instead of showing an empty list.

## How the code is organised

```
src/
  app/            routes only: layout, pages, health route
  components/     ui/ (button, text field, toast) and notes/ (the example)
  actions/        server actions and the data loader for notes
  lib/            apiClient (calls the backend), apiPath (checks ids)
  utils/          pure helpers (classNames, formatDate, response, zod errors)
  contexts/       ToastContext
  reducers/       form reducer
  validations/    zod schemas
  constants/      backend URL, routes, limits
  types/          every shared type
  styles/         globals.css
```

## How the Notes example works

```
app/notes/page.tsx            server: the page
  NotesLoader                 server: loads the notes (actions/notes/getNotes)
    NotesView                 client: the list and the form
      NoteForm                client: form state in a reducer, checks with zod
        server action         server: checks again, calls the API, refreshes the page
          NestJS API → PostgreSQL
```

Read the files in that order. Each one is short.

## Add your own feature

1. Add the type (`types`), limits (`constants`) and schema (`validations`).
2. Copy the three actions in `actions/notes` and change them.
3. Build the components in `components/<feature>` and a page in `app/<feature>`. Keep the data loader inside `Suspense`.
4. Add the route to `constants/routes.ts` and tests beside each file.

## Scripts

| Script                         | Does                     |
| ------------------------------ | ------------------------ |
| `pnpm dev`                     | run the dev server       |
| `pnpm build` / `pnpm start`    | production build and run |
| `pnpm test`                    | unit and component tests |
| `pnpm check` / `pnpm lint:fix` | lint and format          |

## Settings

Listed in `.env.example`. All of them are server only (none starts with `NEXT_PUBLIC_`), so nothing here reaches the browser.

| Variable          | Meaning                                                        |
| ----------------- | -------------------------------------------------------------- |
| `BACKEND_URL`     | where the NestJS API listens (default `http://localhost:8080`) |
| `BACKEND_API_KEY` | only when the backend has `API_KEY` set                        |
| `TRUSTED_PROXY_HOPS` | how many proxies stand in front of this server and add to `X-Forwarded-For`. **Required in production** (the server refuses to start without it). `0` means believe nothing, and then every customer shares one rate limit address at the backend |

## Docker

```bash
docker build -t nextjs-template .
docker run -p 3000:3000 -e BACKEND_URL=http://host.docker.internal:8080 -e TRUSTED_PROXY_HOPS=0 nextjs-template
```

The image runs in production mode, so it needs `TRUSTED_PROXY_HOPS`. Use `0` for a local demo. Behind a load balancer or proxy that adds to `X-Forwarded-For`, set the number of such proxies (1 for one). Never set a value above 0 when browsers can reach this server directly: a browser could then write the header itself and dodge the sign in rate limits.

## Releases

Releases are automatic. Every merge to `master` runs [semantic-release](https://semantic-release.gitbook.io), which reads the commit messages and picks the next version:

| Commit or PR title                                          | Release                                                        |
| ----------------------------------------------------------- | -------------------------------------------------------------- |
| `fix: ...` or `perf: ...`                                   | patch (1.2.0 to 1.2.1)                                         |
| `feat: ...`                                                 | minor (1.2.0 to 1.3.0)                                         |
| `feat!: ...` or a `BREAKING CHANGE:` footer                 | major (1.2.0 to 2.0.0)                                         |
| `docs`, `chore`, `ci`, `test`, `refactor`, `deps`, `docker` | no release (`deps` and `docker` are the types Dependabot uses) |

It then updates `CHANGELOG.md` and the version in `package.json`, tags the commit (`v1.2.0`) and creates a [GitHub Release](https://github.com/koushikpuppala/nextjs-template/releases) with the notes. Pull request titles must follow Conventional Commits (the `PR Title` check enforces it), so the title you write is the release note.

"Use this template" always copies the latest `master`. To start from an older version, download that release's source from the Releases page.

## After you create a repo from this template

1. Change `name`, `repository`, `bugs` and `author` in `package.json`, and the copyright line in `LICENSE`.
2. Update the title and description in `src/app/layout.tsx`.
3. Replace the Notes example with your own feature, or keep it as a reference.
4. Update `AGENTS.md` so it describes your project.
5. Remove the release tooling, or keep it for your own project: `release.config.mjs`, `.github/workflows/release.yml`, `CHANGELOG.md`, and the `semantic-release` packages in `package.json`. The workflow only runs in `koushikpuppala/nextjs-template`, so it does nothing in your copy until you change that line.

## License

[MIT](LICENSE)
