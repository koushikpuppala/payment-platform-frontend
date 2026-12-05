import { expect, it } from 'vitest'
import type { ClientErrorCode } from 'types/apiResult'
import { messageForCode } from './errorMessages'

it('gives a friendly text for the codes a person can do something about', () => {
	expect(messageForCode('RATE_LIMITED', 'x')).toMatch(/wait/i)
	expect(messageForCode('NETWORK_ERROR', 'x')).toMatch(/try again/i)
})

it('falls back to the backend message for any other code, including one added later', () => {
	expect(messageForCode('VALIDATION_FAILED', 'limit is too big')).toBe('limit is too big')
	// A code this build has never heard of: the default branch must still answer.
	expect(messageForCode('BRAND_NEW_CODE' as ClientErrorCode, 'from the backend')).toBe(
		'from the backend',
	)
})
