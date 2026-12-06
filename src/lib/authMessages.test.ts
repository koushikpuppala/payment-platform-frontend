// covers: spec 0005 AC-20 (one clear message per failure, never the backend text for credentials)
import { expect, it } from 'vitest'
import { messageForAuthCode } from './authMessages'

it.each([
	['INVALID_CREDENTIALS', 'The email or password is not right.'],
	['EMAIL_TAKEN', 'An account with this email already exists. Try signing in instead.'],
	['ACCOUNT_SUSPENDED', 'This account is suspended. Please contact support.'],
	['INVALID_REFRESH_TOKEN', 'Your session has ended. Please sign in again.'],
	['RATE_LIMITED', 'Too many attempts. Please wait a few minutes and try again.'],
] as const)('says one fixed sentence for %s, whatever the backend wrote', (code, expected) => {
	expect(messageForAuthCode(code, 'backend text that must not show')).toBe(expected)
})

it('has no countdown in the too many attempts message', () => {
	expect(messageForAuthCode('RATE_LIMITED', '')).not.toMatch(/\d/)
})

it('says the service is unreachable for a network failure', () => {
	expect(messageForAuthCode('NETWORK_ERROR', '')).toMatch(/not reachable/)
})

it('falls back to the general message for a code it does not know', () => {
	expect(messageForAuthCode('SOMETHING_NEW' as never, 'The backend says so.')).toBe(
		'The backend says so.',
	)
})
