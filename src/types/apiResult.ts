// What a typed backend call returns. Every backend shape here comes from the generated types, never by hand.
import type { components } from 'types/openapi.generated'

/** Every code the backend can answer with. Keep a `default` branch when switching on it: codes get added. */
export type ErrorCode = components['schemas']['ErrorCode']

/** One failed field of a request. */
export type FieldError = components['schemas']['FieldError']

/** The `pagination` object of a list answer. */
export type PaginationMeta = components['schemas']['PaginationMeta']

/** The error body the backend sends: `code` is always set, `errors` only on VALIDATION_FAILED. */
export type ErrorBody = components['schemas']['ErrorResponse']

/** The codes a call can fail with: the backend's, plus the one only this client makes up. */
export type ClientErrorCode = ErrorCode | 'NETWORK_ERROR'

/** The part of a success envelope that `call()` reads. */
export type Envelope = {
	message: string
	result?: unknown
	pagination?: PaginationMeta
}

/** The raw answer of an `openapi-fetch` call. */
export type Settled<D, E> = {
	data?: D
	error?: E
	response: Response
}

export type CallSuccess<T> = {
	ok: true
	result: T
	pagination?: PaginationMeta
	message: string
}

export type CallFailure = {
	ok: false
	code: ClientErrorCode
	errors?: FieldError[]
	message: string
	requestId?: string
}

/** Never thrown: a backend call always ends as one of these. Check `ok`. */
export type CallResult<T> = CallSuccess<T> | CallFailure
