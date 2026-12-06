# Payment Platform Frontend

The Next.js site of a payment handling platform: customers see and pay invoices, staff search and review payments, and admins monitor payments, reconcile, refund and control the payment gateways. Its server is the only client of [payment-platform-backend](https://github.com/koushikpuppala/payment-platform-backend).

## What is included

- Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, zod
- Sign in, register, password recovery and an account page, with tokens only in HttpOnly cookies
- Customer invoices and checkout, a payment status page that follows the verified result, staff search and review, admin dashboard, payments, gateways, reconcile and refund
- A design system with Light, Dark and System modes and a component gallery (`/design`, development only)
- Forms that work without JavaScript, axe checks in every component test
- Biome, Vitest and Testing Library, a Dockerfile and Compose file, GitHub Actions

## Run it

Start the API first (see its README), then:

```bash
pnpm install
cp .env.example .env.local      # BACKEND_URL=http://localhost:8080, BACKEND_API_KEY must equal the API's API_KEY
pnpm dev                        # http://localhost:3000
```

Sign in with the demo users the API seeds (`asha@example.test` customer, `staff@example.test`, `admin@example.test`). Or run the site in a container with `docker compose up --build --wait`.

```bash
pnpm check           # Biome
pnpm typecheck       # next typegen, then tsc
pnpm test
pnpm build
pnpm api:sync        # copy openapi.json from the backend checkout, then
pnpm api:generate    # rebuild the typed client
```

## Read next

| Document                                                             | Covers                                                |
| -------------------------------------------------------------------- | ----------------------------------------------------- |
| [docs/guides/frontend.md](docs/guides/frontend.md)                   | how the site works, screens, design, Stitch reference |
| [docs/guides/architecture.md](docs/guides/architecture.md)           | system, payment sequence and data model diagrams      |
| [docs/guides/auth-and-rbac.md](docs/guides/auth-and-rbac.md)         | sign in, roles and permissions                        |
| [docs/guides/gateways.md](docs/guides/gateways.md)                   | gateways, routing, webhooks, reconciliation           |
| [docs/guides/routes-and-roles.md](docs/guides/routes-and-roles.md)   | routes and pages with their roles                     |
| [docs/guides/assignment-report.md](docs/guides/assignment-report.md) | assumptions, risks, limitations, AI usage             |
| [design.md](design.md)                                               | the design system                                     |
| [AGENTS.md](AGENTS.md)                                               | rules for working in this repository                  |
