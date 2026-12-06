// covers: spec 0006 child 0002 AC-8
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { INVOICE_ID } from 'test/invoiceFixtures'
import { createPayment } from './createPayment'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))
vi.mock('next/navigation', () => ({
	redirect: (to: string) => {
		throw new Error(`REDIRECT:${to}`)
	},
}))

const KEY = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'
const PAYMENT_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c99'

const form = (values: Record<string, string>) => {
	const data = new FormData()

	for (const [name, value] of Object.entries(values)) data.set(name, value)

	return data
}
const valid = () => form({ invoiceId: INVOICE_ID, idempotencyKey: KEY, amount: '1', gateway: 'x' })
const answer = (result: unknown) =>
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'ok', result }, { status: 201 })),
	)

beforeEach(() => vi.unstubAllGlobals())
afterEach(() => vi.unstubAllGlobals())

it('sends the invoice id and the key, and nothing else, then redirects to Stripe', async () => {
	answer({
		paymentId: PAYMENT_ID,
		status: 'PENDING',
		amount: { amount: 100, currency: 'INR' },
		checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1',
	})

	await expect(createPayment({}, valid())).rejects.toThrow(
		'REDIRECT:https://checkout.stripe.com/c/pay/cs_test_1',
	)

	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	expect(request.method).toBe('POST')
	expect(new URL(request.url).pathname).toBe('/api/v1/payments')
	expect(request.headers.get('Idempotency-Key')).toBe(KEY)
	expect(await request.clone().json()).toEqual({ invoiceId: INVOICE_ID })
})

it('goes to the payment status page when there is no open checkout page', async () => {
	answer({
		paymentId: PAYMENT_ID,
		status: 'PENDING',
		amount: { amount: 100, currency: 'INR' },
		checkoutUrl: null,
	})

	await expect(createPayment({}, valid())).rejects.toThrow(`REDIRECT:/payments/${PAYMENT_ID}`)
})

it('refuses a checkout address that is not on Stripe, and does not redirect', async () => {
	answer({
		paymentId: PAYMENT_ID,
		status: 'PENDING',
		amount: { amount: 100, currency: 'INR' },
		checkoutUrl: 'https://evil.example/pay',
	})

	const state = await createPayment({}, valid())

	expect(state.error?.message).toMatch(/could not open the payment page/)
})

it('shows a plain message for a backend refusal and keeps the page', async () => {
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json({ code: 'INVOICE_NOT_PAYABLE', message: 'raw' }, { status: 409 }),
			),
	)

	const state = await createPayment({}, valid())

	expect(state.error?.code).toBe('INVOICE_NOT_PAYABLE')
	expect(state.error?.message).toMatch(/nothing left to pay/)
})

it('refuses a bad id or key without calling the backend', async () => {
	vi.stubGlobal('fetch', vi.fn())

	const bad = await createPayment({}, form({ invoiceId: 'nope', idempotencyKey: 'short' }))

	expect(bad.error?.code).toBe('VALIDATION_FAILED')
	expect(fetch).not.toHaveBeenCalled()
})
