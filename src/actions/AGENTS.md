# Actions

## Overview

Server actions and server side data loaders. This is the only code that calls the NestJS backend, always through `lib/apiClient`. One folder per feature, one file per action.

## Key files

| File                | Owns                                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| notes/createNote.ts | server action: validate, `POST` to the API, refresh `/notes` on success |
| notes/updateNote.ts | server action: validate id and input, `PATCH`, refresh                  |
| notes/deleteNote.ts | server action: validate id, `DELETE`, refresh                           |
| notes/getNotes.ts   | data loader for a server component. Not a server action                 |

## Data flow (Notes example)

`app/notes/page.tsx` (server) wraps `NotesLoader` (server, loads data with `getNotes`) in `Suspense`. It passes the notes to `NotesView` (client). The form (`NoteForm`) validates with zod, then `NotesView` calls a server action. The action validates again, calls the NestJS API through `lib/apiClient`, and on success calls `revalidatePath('/notes')`, so the server sends new `notes` props. A toast shows the backend's message.

## Conventions

- A file with `'use server'` on top may export only async functions (a Next.js rule). Types, schemas and constants go in `types`, `validations` and `constants`.
- Every action has the same three steps: validate with zod, call the backend with `apiFetch`, call `revalidatePath(ROUTES.<page>)` only when the call worked.
- Actions never throw to the browser. They return an `ApiResponse`: `errorResponse(...)` for bad input, and `apiFetch` already turns backend and network errors into one.
- An id that ends up in a URL is checked with the zod UUID schema and then passed through `pathId`.
- Name files after what they do (`createNote.ts`). A test sits beside each action and mocks `next/cache` and the global `fetch` (see `createNote.test.ts`).
- Only this folder and `lib/apiClient` read `BACKEND_URL` and `BACKEND_API_KEY`, through `constants/api`.

## Gotchas

- Every export of a `'use server'` file is a public HTTP endpoint, so anyone can call it with any input. That is why each action validates again. Never rely on the form's own checks.
- Do not add `'use server'` to a loader such as `getNotes.ts`. Doing so would turn it into a public endpoint, and it is only meant to be called from a server component.
- The path given to `revalidatePath` must be a real route, so take it from `constants/routes.ts`.
- With Cache Components on, the server component that calls a loader needs a `Suspense` boundary above it, or the build fails.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
