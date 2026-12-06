import { messageForCode } from 'lib/errorMessages'
import type { ClientErrorCode } from 'types/apiResult'

/** What to tell an admin when an admin action fails. A `default` branch is required: the backend adds codes over time. */
export const messageForAdminCode = (code: ClientErrorCode, fallback: string): string => {
	switch (code) {
		case 'REFUND_EXCEEDS_REFUNDABLE':
			return 'That is more than can still be refunded. Check what was already refunded and what is left.'
		case 'UNPROCESSABLE':
			return fallback
		case 'SERVICE_UNAVAILABLE':
			return 'The payment provider cannot be reached right now. Try again in a moment.'
		case 'IDEMPOTENCY_KEY_REUSED':
			return 'This page is out of date. Refresh it and try again.'
		case 'NOT_FOUND':
			return 'We could not find that payment.'
		default:
			return messageForCode(code, fallback)
	}
}
