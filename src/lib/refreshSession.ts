import 'server-only'
import { BASE_API_URL } from 'constants/api'
import { call } from 'lib/apiCall'
import { rawBackendFetch } from 'lib/rawBackendFetch'
import createClient from 'openapi-fetch'
import type { RefreshOutcome } from 'types/auth'
import type { paths } from 'types/openapi.generated'

// Its own client, so it never goes through `backendFetch`, which reads `cookies()` and adds a bearer.
const client = createClient<paths>({ baseUrl: BASE_API_URL })

/**
 * Swaps a refresh token for new tokens (spec 0005 AC-18). It adds no bearer and reads no `cookies()`, because
 * `proxy.ts` calls it before the request's cookies mean anything, and the refresh token goes in the body, never in
 * a header. `forwarded` is the address, user agent and request id of the request being served
 * (`buildForwardedHeaders`), so the backend rate limits the browser and not this server.
 */
export const refreshSession = (
	refreshToken: string,
	forwarded: HeadersInit,
): Promise<RefreshOutcome> =>
	call(
		client.POST('/api/v1/auth/refresh', {
			body: { refreshToken },
			fetch: request => rawBackendFetch(request, forwarded),
		}),
	)
