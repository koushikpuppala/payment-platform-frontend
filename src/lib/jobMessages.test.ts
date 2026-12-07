import { expect, it } from 'vitest'
import { isRetryableCode, messageForJobCode } from './jobMessages'

it('explains the job codes and falls back to the general messages', () => {
	expect(messageForJobCode('VERSION_CONFLICT', 'x')).toContain('Refresh the page')
	expect(messageForJobCode('JOB_NOT_OPEN', 'x')).toContain('completed or cancelled')
	expect(messageForJobCode('DEVICE_ALREADY_INSTALLED', 'x')).toContain('serial number')
	expect(messageForJobCode('NETWORK_ERROR', 'x')).toContain('not reachable')
	expect(messageForJobCode('SOMETHING_NEW' as never, 'The backend said this')).toBe(
		'The backend said this',
	)
})

it('retries only failures that say nothing about the submission', () => {
	for (const code of [
		'NETWORK_ERROR',
		'SERVICE_UNAVAILABLE',
		'INTERNAL_ERROR',
		'RATE_LIMITED',
	] as const)
		expect(isRetryableCode(code)).toBe(true)

	for (const code of [
		'DEVICE_ALREADY_INSTALLED',
		'NOT_FOUND',
		'VALIDATION_FAILED',
		'FORBIDDEN',
	] as const)
		expect(isRetryableCode(code)).toBe(false)
})
