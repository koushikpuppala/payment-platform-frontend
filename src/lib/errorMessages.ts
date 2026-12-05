import type { ClientErrorCode } from 'types/apiResult'

/**
 * What to tell a person for a backend error code. A `default` branch is required: the backend adds codes over
 * time (a new one is not a breaking change), and an unknown one must still show something sensible.
 * Pass the backend's own message as `fallback`; it is safe to show.
 */
export const messageForCode = (code: ClientErrorCode, fallback: string): string => {
	switch (code) {
		case 'NETWORK_ERROR':
		case 'SERVICE_UNAVAILABLE':
			return 'The service is not reachable right now. Please try again in a moment.'
		case 'RATE_LIMITED':
			return 'Too many requests. Please wait a moment and try again.'
		case 'UNAUTHORIZED':
			return 'You need to sign in to do this.'
		case 'FORBIDDEN':
			return 'You are not allowed to do this.'
		case 'INTERNAL_ERROR':
			return 'Something went wrong on our side. Please try again.'
		default:
			return fallback
	}
}
