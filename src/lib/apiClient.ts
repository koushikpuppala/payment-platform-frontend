import 'server-only'
import { API_KEY, BACKEND_TIMEOUT_MS, BASE_API_URL } from 'constants/api'
import { ACCESS_COOKIE } from 'constants/auth'
import { cookies, headers } from 'next/headers'
import { connection } from 'next/server'
import createClient from 'openapi-fetch'
import type { ApiResponse } from 'types/api'
import type { paths } from 'types/openapi.generated'
import { rawBackendFetch } from 'lib/rawBackendFetch'
import { buildForwardedHeaders } from 'utils/forwardedHeaders'
import { errorResponse } from 'utils/response'

/**
 * Calls the NestJS backend from the server (server actions and server components) and always returns an
 * ApiResponse, never throws. Look at `response.error` to know if it worked.
 *
 * This is the untyped helper, still used for the health route. New code uses `api` below.
 */
export const apiFetch = async <T>(
	path: string,
	init: RequestInit = {},
): Promise<ApiResponse<T>> => {
	try {
		const response = await fetch(`${BASE_API_URL}${path}`, {
			...init,
			// Always ask the backend; its own Redis cache already keeps this fast.
			cache: 'no-store',
			// A backend that never answers must not hang the page (spec 0005 AC-18). Giving up throws, and the catch
			// below answers with the same unreachable message.
			signal: AbortSignal.any([
				...(init.signal ? [init.signal] : []),
				AbortSignal.timeout(BACKEND_TIMEOUT_MS),
			]),
			headers: {
				'content-type': 'application/json',
				...(API_KEY ? { 'x-api-key': API_KEY } : {}),
				...init.headers,
			},
		})

		const body = (await response.json()) as ApiResponse<T>

		if (!response.ok || body.error) return errorResponse(body.message || 'The request failed.')

		return body
	} catch {
		return errorResponse('Could not reach the API. Is the backend running?')
	}
}

/**
 * The `fetch` the typed client uses: `rawBackendFetch` plus who is asking. It adds `Authorization: Bearer` from the
 * `pp_access` cookie and the forwarded address, user agent and request id of the incoming request (spec 0005
 * AC-14, AC-21). It reads `cookies()` and `headers()`, so it only works inside a request, and a page that calls
 * the backend through it needs a `Suspense` boundary. A refresh must not use it: see `refreshSession`.
 */
export const backendFetch = async (request: Request): Promise<Response> => {
	// The request id is a fresh random value on every call. `connection()` says this call belongs to a real request,
	// so Next does not try to prerender it and flag the value as unstable.
	await connection()

	const [store, incoming] = await Promise.all([cookies(), headers()])
	const extra = new Headers(buildForwardedHeaders(incoming))
	const access = store.get(ACCESS_COOKIE)?.value

	if (access) extra.set('authorization', `Bearer ${access}`)

	return rawBackendFetch(request, extra)
}

/** The typed client: every route, parameter and answer comes from the backend's committed openapi.json. */
export const api = createClient<paths>({ baseUrl: BASE_API_URL, fetch: backendFetch })
