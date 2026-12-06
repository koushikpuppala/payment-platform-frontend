/** Where the NestJS backend listens. Server only: it is never sent to the browser. */
export const BASE_API_URL = process.env.BACKEND_URL ?? 'http://localhost:8080'

/** Sent as `x-api-key` when the backend has API_KEY set. Leave empty otherwise. */
export const API_KEY = process.env.BACKEND_API_KEY ?? ''

/** The backend's readiness check: answers only when PostgreSQL and Redis are reachable. */
export const HEALTH_READY_PATH = '/api/health/ready'

/**
 * How long the Next server waits for the backend before it gives up (spec 0005 AC-18). A backend that accepts a
 * connection and then never answers would otherwise block every page, since `proxy.ts` waits for a refresh before it
 * renders. A call that gives up counts as a network failure.
 */
export const BACKEND_TIMEOUT_MS = 5_000
