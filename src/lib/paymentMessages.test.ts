// covers: spec 0006 child 0002 AC-8 (a backend error shows an inline message)
import { expect, it } from 'vitest'
import { messageForPaymentCode } from './paymentMessages'

it('has a plain message for each payment code, and never the raw backend text', () => {
	for (const code of [
		'INVOICE_NOT_PAYABLE',
		'GATEWAY_TIMEOUT',
		'GATEWAY_ERROR',
		'IDEMPOTENCY_KEY_IN_FLIGHT',
		'IDEMPOTENCY_KEY_REUSED',
		'NOT_FOUND',
	] as const)
		expect(messageForPaymentCode(code, 'RAW')).not.toBe('RAW')
})

it('falls back to the shared messages, then to the backend message for an unknown code', () => {
	expect(messageForPaymentCode('RATE_LIMITED', 'RAW')).toMatch(/Too many requests/)
	expect(messageForPaymentCode('SOMETHING_NEW' as never, 'Safe backend text')).toBe(
		'Safe backend text',
	)
})
