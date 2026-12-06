# Payment Platform Frontend

The Next.js site of the payment handling platform: customer invoices and checkout, staff payment search, and admin gateway and payment screens. Its server is the only client of `payment-platform-backend`, and the browser talks to Next only. Decisions live in [spec 0001](docs/specs/0001-payment-platform-stack/index.md), the plan in [docs/scope/scope.md](docs/scope/scope.md).

## Build approach

**Tracer Bullet**: prove one real invoice payment through every layer first, then thicken one segment at a time.

## Stack

- **Runtime**: TypeScript 7, Node pinned in the Dockerfile
- **Framework**: Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, `zod` 4
- **Backend**: `payment-platform-backend` (NestJS), called from the server only, through typed calls generated from its committed `openapi.json` (`openapi-fetch`, `openapi-typescript`). Sign in (spec 0005): HttpOnly session cookies set by the Next server, renewed in `src/proxy.ts`
- **UI**: Headless UI for the interactive parts, `lucide-react` icons, TanStack Table v9 for lists, Inter as a committed local font. No shadcn, no Radix, no theme library
- **Tooling**: Biome, Vitest with Testing Library, `axe-core` in every component test
- **Package manager**: pnpm 12, `savePrefix: '~'` in `pnpm-workspace.yaml`, `packageManager` pinned in `package.json`

## Commands

```bash
pnpm install
cp .env.example .env.local   # first time only
pnpm dev
pnpm build
pnpm test                    # vitest run, *.test.ts(x) beside the code
pnpm check                   # biome check (lint and format)
pnpm typecheck               # next typegen, then tsc --noEmit
pnpm api:sync                # copy openapi.json from the backend checkout (BACKEND_REPO_PATH)
pnpm api:generate            # rebuild src/types/openapi.generated.ts from openapi.json

# Docker image (listens on 3000)
docker build -t payment-platform-frontend . && docker run -p 3000:3000 -e BACKEND_URL=http://host.docker.internal:8080 payment-platform-frontend
```

The home page shows the backend's readiness, so start `payment-platform-backend` (port 8080) first. `BACKEND_URL` says where it is.

CI runs the Biome check, the type check, build, unit tests, a Docker build, a dependency audit and a secret scan on every pull request. PR titles follow Conventional Commits.

## Folder map (`src`)

| Folder                     | Holds                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| `app`                      | routes only: layouts, pages, route handlers. Keep logic out of it                                       |
| `components`               | UI. `ui/` is generic (with `dataTable/`), `shells/` the page frames, `design/` the dev gallery          |
| `actions`                  | server actions and the server side data loader, with the data flow (see its AGENTS.md)                  |
| `lib`, `utils`             | helpers that touch the outside (`apiClient`, `apiCall`, `apiPath`) and pure helpers (`classNames`, ...) |
| `contexts`, `reducers`     | React contexts (toasts) and state logic kept out of components (`form`)                                 |
| `validations`, `constants` | zod schemas, and fixed values (backend URL, routes, limits)                                             |
| `types`, `styles`          | every shared type, and `globals.css` with the colour tokens                                             |

## Add a feature

1. Add the type (`types`), limits (`constants`) and zod schema (`validations`).
2. Add the actions to `actions/<feature>/`, shaped like `actions/health/getBackendHealth.ts`.
3. Build `components/<feature>/` and `app/<feature>/page.tsx`, with the data loader inside `Suspense`. Add the route to `constants/routes.ts`.
4. Add `*.test.ts(x)` beside each file.

## Rules

- Biome formats: tabs, single quotes (also in JSX), no semicolons, 100 columns, trailing commas. Run `pnpm check` before committing.
- File names are camelCase (`formatDate.ts`, `createNote.ts`), and React component and context files are PascalCase (`NoteForm.tsx`, `ToastContext.tsx`). Biome enforces it (`useFilenamingConvention`). Framework files keep their required names (`page.tsx`, `layout.tsx`, `route.ts`).
- Never use `any`. Prefer small single purpose components and modules.
- Use arrow functions (`const x = () => {}`), not the `function` keyword (Biome plugin `no-function-declaration`). Pages, layouts and components are `const` arrow functions with a default export at the end.
- Declare types in `src/types` and import them with `import type` (Biome plugin `no-local-type-declaration`; exempt: tests and `src/types`). Component props types go in `types/components.ts`.
- Import from `src` by bare path (`components/...`), not `../..`. The alias is `"*": ["./src/*"]` in `tsconfig.json`.
- The backend contract is `openapi.json` (copied from the backend) and `src/types/openapi.generated.ts` (built from it). Never edit either by hand, and never write a response type for a backend route by hand: take it from `components['schemas']` (see `src/types/auditLog.ts`).
- Only the server talks to the backend. `BACKEND_URL` and `BACKEND_API_KEY` have no `NEXT_PUBLIC_` prefix and must not get one. Server actions follow `src/actions/AGENTS.md`.
- Add `'use client'` only to files that need state, effects or browser APIs. Give every form field a unique id (`useId`).
- Colours are tokens (see Design system below), defined in both modes. Never write a hex value, a Tailwind palette class (`bg-red-600`, `text-white`) or a `dark:` variant: a test fails the build on all three.
- `next.config.ts` sets `output: 'standalone'`, which the Dockerfile relies on. Keep `GET /api/health` cheap and free of dependencies: the Docker `HEALTHCHECK` calls it.
- Tests live beside the source. Mock server actions with `vi.mock('actions/...')`. Secrets live in `.env*` files, never commit or print them. Add every setting to `.env.example` and `environment.d.ts`.
- The Dockerfile installs `pnpm@12.26.0`, which must stay equal to `packageManager`.
- Commit messages and PR titles follow Conventional Commits, because they decide the next release (`release.config.mjs`). Never edit `CHANGELOG.md` or the `package.json` version by hand: the release commit owns them.

## Gotchas

- `pnpm typecheck` runs `next typegen` first. `LayoutProps` and the route types are generated into `.next/types`, which a fresh clone does not have, so plain `tsc` fails there.
- Cache Components is on: reading data in a page needs a `Suspense` boundary around the component that reads it, or the build fails.
- Biome skips `design.md`, `skills-lock.json`, `.agents` and `.claude` (`biome.json`). Do not format `design.md` by hand or with a tool: the token test needs the colour table header row to stay exactly `| Token | Role | Light | Dark |`, and a formatter pads it.
- Dates are formatted in UTC (`utils/formatDate`) so the server and the browser print the same text. A local time zone would cause hydration errors.
- **Theme and Cache Components.** The colour mode is `light`, `dark` or `system`, kept in `localStorage` under `theme`. A blocking script in `<head>` (`themeInitScript` in `constants/theme.ts`) sets `data-theme` on `<html>` before the first paint, and `ThemeSync` keeps it in step. The root layout must read no cookie, header or other request data (a test fails on `next/headers`, `cookies` and `connection`), or every page stops being prerendered. Do not add a theme library or a theme cookie.
- **Server to client.** A server file cannot pass a function or a component to a `'use client'` component. So nav icons are names (`IconName`), `DataTable` columns (with cell functions) are defined in a small `'use client'` wrapper per list, and a component a server file draws (like `Pagination`) must not attach an event handler unless one was passed in.
- `DataTable` reads the address with `useSearchParams`, so every page that draws it wraps it in `Suspense`.
- pnpm refuses releases younger than a day (`minimumReleaseAge`). Do not add `minimumReleaseAgeExclude` entries: wait a day or pin the previous version.
- Browser automation tabs that are not in front never finish React's streaming swap, so a page can look stuck on its loading text. Bring the tab to the front.
- `.github/workflows/release.yml` only runs in `koushikpuppala/nextjs-template`, so no release is cut from this repo. Keep the Conventional Commit format anyway, and do not edit `CHANGELOG.md` or the version by hand.
- **API contract flow** ([spec 0003](docs/specs/0003-api-contract-conventions/index.md)). A backend contract change is two pull requests with the same branch name, merged backend first. In the frontend one: `pnpm api:sync`, then `pnpm api:generate`, commit `openapi.json` and the generated types, and fix what the compiler now flags. CI checks out the backend branch with the same name (else `master`) and fails when either file differs. Once the backend merges, other frontend pull requests fail that check until the paired one merges, so merge it right after or re-run its CI.
- **Versioning.** Adding an optional response field, a route or an error code stays in `/api/v1`. Removing or renaming a field, changing a type or meaning, adding a required request field or tightening validation needs `/api/v2`. Code that switches on `ErrorCode` must keep a `default` branch (see `lib/errorMessages.ts`), so a new code never breaks the app.
- `api:generate` runs `openapi-typescript` on a TypeScript 6 alias (`typescript-6`, loaded by `scripts/useTypescript6.mjs`) because it cannot read TypeScript 7. The app stays on 7. Drop the alias when `openapi-typescript` supports 7.
- `apiFetch` never throws. It returns an `ApiResponse` that carries the HTTP status, so callers can tell 401, 409 and 422 apart. `GET /api/health` reports ok even when the backend is down, so read `/api/health/ready` on the backend for real readiness.

## Design system

The visual source of truth is [design.md](design.md), decided in [spec 0004](docs/specs/0004-design-system-ui-foundation/index.md). Read it before you build a screen.

- **Tokens.** Every colour is a token (`background`, `card`, `primary`, `danger-soft`, ...), defined once for light and once for dark in `src/styles/globals.css`, with the same table in `design.md`. A unit test fails when the two disagree, when a token is missing in one mode, or when a named pair (text on its surface) falls under its WCAG contrast. Change a colour in `design.md` and both blocks together.
- **Modes.** Light, Dark and System (the default), switched by `ThemeToggle`. Components never branch on the mode.
- **Density.** `data-density` on a shell root sets the CSS variables `--control-h`, `--row-h`, `--text-body`, `--pad-card` and `--gap-section`. Customer is comfortable, staff and admin are compact. Components take no density prop.
- **Shells.** `CustomerShell`, `StaffShell`, `AdminShell` and `AuthShell` (`components/shells`), one per route group layout (`(customer)`, `(staff)`, `(admin)`, `(auth)`). They hold no sign in, role or session logic: layouts pass `navItems` and a `userMenu` slot (`UserMenu` inside `Suspense`). Below `md` one `NavDrawer` replaces the sidebar and the links.
- **Lists.** `parseListQuery` (`validations/listQuery.ts`) is the one place a list page turns the address bar into backend query values (`page`, `limit` up to 100, `sort` with a leading `-`, `from`, `to`, named filters). `DataTable` (`components/ui/dataTable`) keeps the same names in the address bar and writes it only when someone acts, never on mount. A column sorts only when its id is in the backend sort allowlist.
- **Gallery.** `/design`, `/design/shells/[shell]` and `/design/table` show every part in both modes. They return 404 in a production build and are linked from nowhere. Add a section there when you add a component.
- **Visual quality bar** (`design.md` section 9, checked by tests): four surface levels with flat bordered panels (only overlays carry a shadow); two motion durations (150ms, 200ms), `ease-out`, every transition and animation behind `motion-safe:`; spacing only in the steps 0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16 plus the density variables; no gradients, blur or glow. Never build a class name by interpolation (`p-${n}`): Tailwind and the scans cannot see it.

## Sign in and sessions

Decided in [spec 0005](docs/specs/0005-email-password-sign-in/index.md). The backend owns who is signed in; this app keeps the tokens and shows the result.

- **Cookies.** `pp_access` (15 minutes) and `pp_refresh` (7 days idle, 30 day cap) are HttpOnly, SameSite Lax, Secure in production. Their Max-Age is the backend's own count of seconds (`accessTokenExpiresIn`, `refreshTokenExpiresIn`), never worked out from this server's clock. Only `lib/session.ts`, `lib/apiClient.ts`, `actions/auth/getCurrentUser.ts` and `proxy.ts` read the cookie names (a test enforces it). No token ever goes in a server action return value, a component prop or a log line.
- **`src/proxy.ts`** renews the tokens before a page renders when `pp_refresh` exists and `pp_access` is missing or under 60 seconds from expiry (it decodes `exp` without verifying: it decides _when_, never _who_). It hands the new token to the same render by rewriting the request `cookie` header, and to the browser with `Set-Cookie`. One refresh runs per refresh token and its answer is kept for 10 seconds after it settles (`lib/sharedRefresh.ts`), so a late duplicate never sends the old token again. Only the request that started the refresh gets the new refresh token: a repeat gets the new access token and `refreshToken: null`, so it leaves the `pp_refresh` cookie alone and never overwrites the starter's. A transient failure (5xx, no network, 429) is forgotten at once, so the next request tries again. 401 clears the cookies and goes to `/sign-in?next=`, 403 to `/sign-in?reason=suspended`, a 5xx or no network keeps the cookies and the page shows `SessionUnavailable` with a retry (`x-auth-unavailable`). It sets `x-pathname` for `requireUser()` and drops browser sent copies of both headers.
- **`refreshSession`** adds no bearer and reads no `cookies()`. Never call a refresh through `backendFetch`.
- **Pages check the user, layouts do not.** Each page in a protected area starts with `const user = await requireUser()` (`actions/auth/requireUser.ts`): it returns the user, redirects a signed out visitor to `/sign-in?next=`, and returns `null` when the session cannot be read right now, which the page answers with `<SessionUnavailable />`. A layout cannot protect its children (Next renders them in parallel, and a client side move skips a layout), so the three protected layouts only wrap `children` in a bare `Suspense` (request data needs one) and pass `<UserMenu />` inside `Suspense` as `userMenu`. A scan test (`src/test/protectedPages.test.ts`) finds every page under a protected URL and fails if one does not call `requireUser()` first, so a new page cannot ship unguarded. `getCurrentUser()` answers `user`, `signedOut` (no cookie or a 401) or `unavailable` (anything else), never a guess. `/`, `/sign-in` and `/register` draw `RedirectSignedIn` inside `Suspense`: it sends a signed in visitor to their role's page (the role is not in the token).
- **`next` values** go through `utils/safeNextPath.ts` on both sides (sign in page and action): a single leading `/`, no `//`, no backslash, no control character, inside a protected prefix (`constants/routes.ts`).
- **`backendFetch`** adds the bearer, the user agent, a fresh request id and the forwarded address, and every backend call (`rawBackendFetch`, `apiFetch`) gives up after 5 seconds (`BACKEND_TIMEOUT_MS`), answering the synthetic 503 `NETWORK_ERROR`, so a hung backend shows the retry state in about 5 seconds instead of holding the page. It calls `connection()` first, because the request id is a random value Next must not prerender. Anything that calls the backend needs a `Suspense` boundary above it.
- **`TRUSTED_PROXY_HOPS`** is the number of proxies in front of this server, and it is how the client address is chosen (`utils/forwardedHeaders.ts`): the Nth entry of `x-forwarded-for` counted from the right, never the left side, which a browser can write. `0` forwards no address at all (every customer then shares one rate limit bucket). It is read when the server starts (`instrumentation.ts` refuses to start when it is set but not a whole number, and in production when it is not set), never at build time. Next only fills `x-forwarded-for` when the header is missing, so behind a proxy the count must match the real number of proxies.
- **Forms work without JavaScript.** A form whose page reads request data (`searchParams`) sits behind `Suspense`, and streamed content stays hidden until a script swaps it in. So the `Suspense` fallback of a form is the whole form (`/sign-in` does this), never a spinner, and an action that needs a value only the streamed copy has (`next`) reads it from the `Referer` too (`utils/nextFromReferer.ts`, still checked by `safeNextPath`). Without JavaScript the suspended notice is not shown, and the pages after sign in still need JavaScript to finish loading.
- **Passwords** are counted in Unicode code points (`utils/codePointLength.ts`), like the backend, and never trimmed.

## Specs

Stored in `docs/specs/NNNN-title/index.md`, with the reasoning in `rationale.md`. The feature plan is `docs/scope/scope.md`.

## Agent skills

- [openapi-fetch](.claude/skills/openapi-fetch/): `prescottprue/agent-skills`, the typed `openapi-fetch` client
- [openapi-to-typescript](.claude/skills/openapi-to-typescript/): `softaworks/agent-toolkit`, types generated from an OpenAPI document
- [table-features](.claude/skills/table-features/) and [table-state](.claude/skills/table-state/): `tanstack/table`, TanStack Table v9 features and state (read these before touching `DataTable`)
- [tailwind-design-system](.claude/skills/tailwind-design-system/): `giuseppe-trisciuoglio/developer-kit`, Tailwind 4 tokens and theming (this repo's rules in `design.md` and Rules above win where they differ)
- [frontend-a11y](.claude/skills/frontend-a11y/): `mikemai2awesome/agent-skills`, accessible components and WCAG checks
- [headlessui](.claude/skills/headlessui/): `bobmatnyc/claude-mpm-skills`, Headless UI unstyled accessible component patterns (the interactive parts in `components/ui`)
- [lucide-icons](.claude/skills/lucide-icons/): `aksuharun/skills`, correct `lucide-react` usage and tree shaking
- [axe-core](.claude/skills/axe-core/): `claude-dev-suite/claude-dev-suite`, automated WCAG checks with axe in Vitest and CI (see `src/test/expectNoAxeViolations.ts`)
- MCP servers: Deque Axe MCP (recommended, not connected: free tier needs an email signup, remediation is paid)

## Context files

- [src/actions/AGENTS.md](src/actions/AGENTS.md) (server actions, server side data loaders and the data flow of the backend status page)
- [src/components/AGENTS.md](src/components/AGENTS.md) (component rules: file names, `asChild`, dialog titles, status never by colour alone, the server and client line)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
