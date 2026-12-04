# Actions

## Overview

Server actions and server side data loaders. This is the only code that calls the NestJS backend, always through `lib/apiClient`. One folder per feature, one file per action.

## Key files

| File                       | Owns                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| health/getBackendHealth.ts | data loader for a server component: asks the backend if it is ready. Not a server action |

## Data flow (backend status page)

`app/page.tsx` (server) renders `BackendStatus` with the result of `getBackendHealth`, which calls the backend's readiness route through `lib/apiClient`. A failed or unreachable backend comes back as an `ApiResponse` error and the page shows "Backend not ready". There is no form or write action yet. When one is added, the flow is: the client form validates with zod, a server action validates again, calls the API through `lib/apiClient`, and on success calls `revalidatePath` so the server sends fresh props. A toast shows the backend's message.

## Conventions

- A file with `'use server'` on top may export only async functions (a Next.js rule). Types, schemas and constants go in `types`, `validations` and `constants`.
- Every action has the same three steps: validate with zod, call the backend with `apiFetch`, call `revalidatePath(ROUTES.<page>)` only when the call worked.
- Actions never throw to the browser. They return an `ApiResponse`: `errorResponse(...)` for bad input, and `apiFetch` already turns backend and network errors into one.
- An id that ends up in a URL is checked with the zod UUID schema and then passed through `pathId`.
- Name files after what they do (`getBackendHealth.ts`). A test sits beside each action and mocks the global `fetch`, plus `next/cache` for an action that revalidates (see `health/getBackendHealth.test.ts`).
- Only this folder and `lib/apiClient` read `BACKEND_URL` and `BACKEND_API_KEY`, through `constants/api`.

## Gotchas

- Every export of a `'use server'` file is a public HTTP endpoint, so anyone can call it with any input. That is why each action validates again. Never rely on the form's own checks.
- Do not add `'use server'` to a loader such as `getBackendHealth.ts`. Doing so would turn it into a public endpoint, and it is only meant to be called from a server component.
- The path given to `revalidatePath` must be a real route, so take it from `constants/routes.ts`.
- With Cache Components on, the server component that calls a loader needs a `Suspense` boundary above it, or the build fails.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
