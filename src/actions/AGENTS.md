# Actions

## Overview

Server actions and server side data loaders. This is the only code that calls the NestJS backend, always through `lib/apiClient`. One folder per feature, one file per action.

Two ways to call the backend. New code uses the typed client: `call(api.GET('/api/v1/...'))` returns a `CallResult` (`{ ok: true, result, pagination?, message }` or `{ ok: false, code, errors?, message, requestId }`), with every type taken from the generated `openapi.json` types. `apiFetch` is the older untyped helper that returns an `ApiResponse`, still used for the health route.

## Key files

| File                                                          | Owns                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| health/getBackendHealth.ts                                    | data loader for a server component: asks the backend if it is ready. Not a server action                                                                                                                                                                                          |
| auditLog/listAuditLogs.ts                                     | typed data loader: one page of the audit log through `api` and `call()`. Not a server action                                                                                                                                                                                      |
| auth/signIn.ts, register.ts                                   | server actions for `useActionState` forms: zod, backend call, cookies, redirect. They return `AuthFormState`, never a token                                                                                                                                                       |
| auth/signOut.ts                                               | server action: ends the session on the backend best effort, always clears both cookies, always redirects                                                                                                                                                                          |
| auth/getCurrentUser.ts, requireUser.ts, endExistingSession.ts | loaders (not server actions): the session answer (`user`, `signedOut` or `unavailable`, one `/auth/me` per request), the page level check built on it (the user, a redirect to sign in, or `null` when the session cannot be read), and the best effort logout before new cookies |

## Data flow (backend status page)

`app/page.tsx` (server) renders `BackendStatus` with the result of `getBackendHealth`, which calls the backend's readiness route through `lib/apiClient`. A failed or unreachable backend comes back as an `ApiResponse` error and the page shows "Backend not ready". There is no form or write action yet. When one is added, the flow is: the client form validates with zod, a server action validates again, calls the API through `lib/apiClient`, and on success calls `revalidatePath` so the server sends fresh props. A toast shows the backend's message.

## Conventions

- A file with `'use server'` on top may export only async functions (a Next.js rule). Types, schemas and constants go in `types`, `validations` and `constants`.
- Every action has the same three steps: validate with zod, call the backend with `call(api.<METHOD>(...))`, call `revalidatePath(ROUTES.<page>)` only when `result.ok` is true.
- Actions never throw to the browser. A typed call returns a `CallResult`, and `call()` already turns backend errors, a network failure and an unreadable answer into `{ ok: false, code, ... }`. Bad input a zod schema refuses is returned as `{ ok: false, code: 'VALIDATION_FAILED', errors, message }` in the same shape. Switch on `code` with a `default` branch, never on the message text.
- An id that ends up in a URL is checked with the zod UUID schema and then passed through `pathId`.
- Name files after what they do (`getBackendHealth.ts`). A test sits beside each action and mocks the global `fetch`, plus `next/cache` for an action that revalidates (see `health/getBackendHealth.test.ts`).
- Loaders and `lib/apiClient` start with `import 'server-only'`, so a client component that imports one fails the build instead of shipping the service key.
- Only this folder and `lib/apiClient` read `BACKEND_URL` and `BACKEND_API_KEY`, through `constants/api`.

## Gotchas

- `redirect()` works by throwing, so call it outside any `try`. A form action that redirects returns state only for a refusal.
- Sign in and register end the browser's earlier session (`endExistingSession`) only after the backend accepted the credentials, so a mistyped password never signs anyone out.

- Every export of a `'use server'` file is a public HTTP endpoint, so anyone can call it with any input. That is why each action validates again. Never rely on the form's own checks.
- Do not add `'use server'` to a loader such as `getBackendHealth.ts` or `listAuditLogs.ts`. Doing so would turn it into a public endpoint, and it is only meant to be called from a server component.
- The path given to `revalidatePath` must be a real route, so take it from `constants/routes.ts`.
- With Cache Components on, the server component that calls a loader needs a `Suspense` boundary above it, or the build fails.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
