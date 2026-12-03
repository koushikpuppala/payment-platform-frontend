# Next.js Template

## Stack

- **Runtime**: TypeScript 7, Node pinned in the Dockerfile
- **Framework**: Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, `zod` 4
- **Backend**: the NestJS template (`nestjs-template`), called from the server only
- **Tooling**: Biome, Vitest with Testing Library
- **Package manager**: pnpm 12, `savePrefix: '~'` in `pnpm-workspace.yaml`, `packageManager` pinned in `package.json`

## Commands

```bash
pnpm install
cp .env.example .env.local   # first time only
pnpm dev
pnpm build
pnpm test                    # vitest run, *.test.ts(x) beside the code
pnpm check                   # biome check (lint and format)

# Docker image (listens on 3000)
docker build -t nextjs-template . && docker run -p 3000:3000 -e BACKEND_URL=http://host.docker.internal:8080 nextjs-template
```

The Notes example needs the backend: start `nestjs-template` (port 8080). `BACKEND_URL` says where it is.

CI runs lint, build, unit tests, a Docker build, a dependency audit and a secret scan on every pull request. PR titles follow Conventional Commits.

## Folder map (`src`)

| Folder                     | Holds                                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `app`                      | routes only: layouts, pages, route handlers. Keep logic out of it                            |
| `components`               | UI. `ui/` is generic (button, text field, toast), the rest is grouped by feature (`notes/`)  |
| `actions`                  | server actions and the server side data loader, with the data flow (see its AGENTS.md)       |
| `lib`, `utils`             | helpers that touch the outside (`apiClient`, `apiPath`) and pure helpers (`classNames`, ...) |
| `contexts`, `reducers`     | React contexts (toasts) and state logic kept out of components (`form`)                      |
| `validations`, `constants` | zod schemas, and fixed values (backend URL, routes, limits)                                  |
| `types`, `styles`          | every shared type, and `globals.css` with the colour tokens                                  |

## Add a feature

1. Add the type (`types`), limits (`constants`) and zod schema (`validations`).
2. Copy the three actions in `actions/notes` to `actions/<feature>/`.
3. Build `components/<feature>/` and `app/<feature>/page.tsx`, with the data loader inside `Suspense`. Add the route to `constants/routes.ts`.
4. Add `*.test.ts(x)` beside each file.

## Rules

- Biome formats: tabs, single quotes (also in JSX), no semicolons, 100 columns, trailing commas. Run `pnpm check` before committing.
- File names are camelCase (`formatDate.ts`, `createNote.ts`), and React component and context files are PascalCase (`NoteForm.tsx`, `ToastContext.tsx`). Biome enforces it (`useFilenamingConvention`). Framework files keep their required names (`page.tsx`, `layout.tsx`, `route.ts`).
- Never use `any`. Prefer small single purpose components and modules.
- Use arrow functions (`const x = () => {}`), not the `function` keyword (Biome plugin `no-function-declaration`). Pages, layouts and components are `const` arrow functions with a default export at the end.
- Declare types in `src/types` and import them with `import type` (Biome plugin `no-local-type-declaration`; exempt: tests and `src/types`). Component props types go in `types/components.ts`.
- Import from `src` by bare path (`components/...`), not `../..`. The alias is `"*": ["./src/*"]` in `tsconfig.json`.
- Only the server talks to the backend. `BACKEND_URL` and `BACKEND_API_KEY` have no `NEXT_PUBLIC_` prefix and must not get one. Server actions follow `src/actions/AGENTS.md`.
- Add `'use client'` only to files that need state, effects or browser APIs. Give every form field a unique id (`useId`).
- Use theme colours and tokens from `src/styles/globals.css`, never a hex value written into a class.
- `next.config.ts` sets `output: 'standalone'`, which the Dockerfile relies on. Keep `GET /api/health` cheap and free of dependencies: the Docker `HEALTHCHECK` calls it.
- Tests live beside the source. Mock server actions with `vi.mock('actions/...')`. Secrets live in `.env*` files, never commit or print them. Add every setting to `.env.example` and `environment.d.ts`.
- The Dockerfile installs `pnpm@12.26.0`, which must stay equal to `packageManager`.
- Commit messages and PR titles follow Conventional Commits, because they decide the next release (`release.config.mjs`). Never edit `CHANGELOG.md` or the `package.json` version by hand: the release commit owns them.

## Gotchas

- Cache Components is on: reading data in a page needs a `Suspense` boundary around the component that reads it, or the build fails.
- Dates are formatted in UTC (`utils/formatDate`) so the server and the browser print the same text. A local time zone would cause hydration errors.
- pnpm refuses releases younger than a day (`minimumReleaseAge`). Do not add `minimumReleaseAgeExclude` entries: wait a day or pin the previous version.
- Browser automation tabs that are not in front never finish React's streaming swap, so a page can look stuck on its loading text. Bring the tab to the front.
- On every merge to `master`, `.github/workflows/release.yml` runs semantic-release, which pushes a `chore(release): x.y.z [skip ci]` commit and tags it. Pull before you start work, and keep `master` open to pushes from `github-actions[bot]`. The job only runs in `koushikpuppala/nextjs-template`.

## Context files

- [src/actions/AGENTS.md](src/actions/AGENTS.md) (server actions, server side data loaders and the data flow of the Notes example)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
