import 'server-only'
import { API_KEY, BASE_API_URL } from 'constants/api'
import createClient from 'openapi-fetch'
import type { ApiResponse } from 'types/api'
import type { paths } from 'types/openapi.generated'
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
 * The `fetch` the typed client uses. It adds the service key, never lets Next cache the answer, and turns
 * a network failure into a synthetic 503 with the code NETWORK_ERROR (a code only this client makes up), so
 * a caller handles one error shape whether the backend answered or not.
 */
export const backendFetch = async (request: Request): Promise<Response> => {
	try {
		const headers = new Headers(request.headers)

		if (API_KEY) headers.set('x-api-key', API_KEY)

		return await fetch(new Request(request, { headers }), { cache: 'no-store' })
	} catch {
		return Response.json(
			{
				message: 'Could not reach the API. Is the backend running?',
				error: true,
				code: 'NETWORK_ERROR',
				statusCode: 503,
				timestamp: new Date().toISOString(),
				endpoint: `${request.method} ${new URL(request.url).pathname}`,
			},
			{ status: 503 },
		)
	}
}

/** The typed client: every route, parameter and answer comes from the backend's committed openapi.json. */
export const api = createClient<paths>({ baseUrl: BASE_API_URL, fetch: backendFetch })
