import 'server-only'
import { API_KEY, BACKEND_TIMEOUT_MS } from 'constants/api'

/**
 * The `fetch` of every typed call, in two layers (`backendFetch` in `apiClient.ts` is the other). This one adds the service key, never lets Next cache the answer,
 * and turns a network failure into a synthetic 503 with the code NETWORK_ERROR (a code only this client makes
 * up), so a caller handles one error shape whether the backend answered or not. It reads nothing from the
 * request in flight, so `proxy.ts` can use it too. `extra` adds headers (the bearer, the forwarded address). It gives up
 * after `BACKEND_TIMEOUT_MS`.
 */
export const rawBackendFetch = async (request: Request, extra?: HeadersInit): Promise<Response> => {
	try {
		const headers = new Headers(request.headers)

		for (const [name, value] of new Headers(extra)) headers.set(name, value)

		if (API_KEY) headers.set('x-api-key', API_KEY)

		// One time limit around the whole call: connecting, the headers and reading the body. A caller's own signal
		// still ends it sooner. Giving up throws here and becomes the synthetic NETWORK_ERROR below, and an abort
		// while the body is read reaches the catch in `call()`, which gives the same answer.
		const signal = AbortSignal.any([request.signal, AbortSignal.timeout(BACKEND_TIMEOUT_MS)])

		return await fetch(new Request(request, { headers }), { cache: 'no-store', signal })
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
