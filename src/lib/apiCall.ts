import type { CallFailure, CallResult, Envelope, ErrorBody, Settled } from 'types/apiResult'

// The backend answered, but not with its standard error body (a proxy page, an empty 502).
const unreadable = (response: Response): CallFailure => ({
	ok: false,
	code: 'NETWORK_ERROR',
	message: 'The API gave an answer this app cannot read.',
	requestId: response.headers.get('x-request-id') ?? undefined,
})

const isErrorBody = (value: unknown): value is ErrorBody =>
	typeof value === 'object' &&
	value !== null &&
	'code' in value &&
	typeof value.code === 'string' &&
	'message' in value &&
	typeof value.message === 'string'

/**
 * Turns the answer of a typed call (`api.GET(...)`) into one result type that never throws:
 *   { ok: true, result, pagination?, message }  or  { ok: false, code, errors?, message, requestId }
 * A network failure arrives here as the synthetic 503 from `backendFetch`, so it needs no special case.
 */
export const call = async <D extends Envelope, E>(
	request: Promise<Settled<D, E>>,
): Promise<CallResult<D['result']>> => {
	try {
		const { data, error, response } = await request

		if (error !== undefined) {
			if (!isErrorBody(error)) return unreadable(response)

			return {
				ok: false,
				code: error.code,
				errors: error.errors,
				message: error.message,
				requestId: error.requestId ?? response.headers.get('x-request-id') ?? undefined,
			}
		}

		if (data === undefined) return unreadable(response)

		return { ok: true, result: data.result, pagination: data.pagination, message: data.message }
	} catch {
		// A body that is not valid JSON on a 200, or anything the client itself threw.
		return {
			ok: false,
			code: 'NETWORK_ERROR',
			message: 'Could not reach the API. Is the backend running?',
		}
	}
}
