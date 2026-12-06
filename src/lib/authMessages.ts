import { messageForCode } from 'lib/errorMessages'
import type { ClientErrorCode } from 'types/apiResult'

/**
 * What to tell a person for an error of register, sign in or sign out. A `default` branch is required: the
 * backend adds codes over time, and an unknown one still shows the general message.
 * Never put the backend's own text for a credentials error on screen, the fixed sentence here is the one.
 */
export const messageForAuthCode = (code: ClientErrorCode, fallback: string): string => {
	switch (code) {
		case 'INVALID_CREDENTIALS':
			return 'The email or password is not right.'
		case 'EMAIL_TAKEN':
			return 'An account with this email already exists. Try signing in instead.'
		case 'ACCOUNT_SUSPENDED':
			return 'This account is suspended. Please contact support.'
		case 'INVALID_REFRESH_TOKEN':
			return 'Your session has ended. Please sign in again.'
		case 'RATE_LIMITED':
			return 'Too many attempts. Please wait a few minutes and try again.'
		default:
			return messageForCode(code, fallback)
	}
}
