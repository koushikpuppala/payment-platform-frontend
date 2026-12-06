# Frontend guide

A Next.js 16 site (App Router, Cache Components, React 19, Tailwind 4). Its server is the only client of the API: the browser never sees a token, the service key or the API address.

## How it talks to the API

Typed calls generated from the API's `openapi.json` (`openapi-fetch`). Server actions validate again with zod, call the API, and return a plain state (never a token or a password). Loaders for server components are not server actions on purpose. Sign in keeps the access and refresh tokens in HttpOnly cookies, and `src/proxy.ts` renews them before a page renders.

## Screens

| Area | Pages |
| --- | --- |
| auth | sign in, register, forgot password, reset password, verify email |
| customer | invoices, invoice detail with Pay now, payment status (updates itself), account (change password, sign out of all devices, verify email notice) |
| staff | payment search with filters, payment review with attempts and events |
| admin | dashboard, every branch payment list with branch and gateway filters, review with Reconcile and Refund, gateway switches and weights |

Forms work without JavaScript. The payment status page refreshes every 2 seconds for a minute, then every 10 seconds, and has a plain Refresh link. A checkout address is followed only if it is on Stripe, Razorpay or Cashfree's hosted page.

## Design

`design.md` is the single source of truth: Light, Dark and System modes, an indigo accent, Inter, two densities (comfortable for customers, compact for staff and admin), status shown by word and icon, never colour alone. Colours are tokens defined in `src/styles/globals.css` and a test keeps `design.md` and the CSS in step. The development only `/design` gallery shows every component in both modes, and approved screenshots are in `docs/specs/0004-design-system-ui-foundation/screens/`.

**Stitch.** A Stitch project (`8109587367362789494`) exists as an optional visual reference only. Nothing in the code, tests or CI depends on it, and `design.md` does not have to match it. Its screens were replaced by the approved gallery screenshots above.

## Run it

```bash
pnpm install
cp .env.example .env.local     # BACKEND_URL, BACKEND_API_KEY (the API's API_KEY), TRUSTED_PROXY_HOPS
pnpm dev                       # http://localhost:3000, needs the API on :8080
```

In a container: `docker compose up --build --wait` (it reaches the API on your machine through `host.docker.internal`).

```bash
pnpm check && pnpm typecheck && pnpm test && pnpm build
pnpm api:sync && pnpm api:generate   # after the API's contract changes
```
