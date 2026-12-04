/** Where the NestJS backend listens. Server only: it is never sent to the browser. */
export const BASE_API_URL = process.env.BACKEND_URL ?? 'http://localhost:8080'

/** Sent as `x-api-key` when the backend has API_KEY set. Leave empty otherwise. */
export const API_KEY = process.env.BACKEND_API_KEY ?? ''

/** The backend's readiness check: answers only when PostgreSQL and Redis are reachable. */
export const HEALTH_READY_PATH = '/api/health/ready'
