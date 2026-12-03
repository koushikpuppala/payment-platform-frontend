import { API_KEY, BASE_API_URL } from 'constants/api'
import type { ApiResponse } from 'types/api'
import { errorResponse } from 'utils/response'

/**
 * Calls the NestJS backend from the server (server actions and server components) and always returns an
 * ApiResponse, never throws. Look at `response.error` to know if it worked.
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
