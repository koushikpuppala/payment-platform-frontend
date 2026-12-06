// covers: spec 0007 child 0003 AC-1, AC-4, AC-7
import { afterEach, expect, it, vi } from 'vitest'
import { STAFF_PAYMENT_ID } from 'test/staffPaymentFixtures'
import { getPaymentReview } from './getPaymentReview'
import { listPayments } from './listPayments'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

afterEach(() => vi.unstubAllGlobals())

it('asks the backend for the list with the filters it was given', async () => {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: [] })))
	await listPayments({ status: 'FAILED', customer: 'asha' })

	const [[request]] = vi.mocked(fetch).mock.calls as unknown as [[Request]]
	const url = new URL(request.url)

	expect(url.pathname).toBe('/api/v1/payments')
	expect(url.searchParams.get('status')).toBe('FAILED')
	expect(url.searchParams.get('customer')).toBe('asha')
})

it('asks for the review of one payment', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: { id: STAFF_PAYMENT_ID } })),
	)
	await getPaymentReview(STAFF_PAYMENT_ID)

	const [[request]] = vi.mocked(fetch).mock.calls as unknown as [[Request]]

	expect(new URL(request.url).pathname).toBe(`/api/v1/payments/${STAFF_PAYMENT_ID}/review`)
})

it('answers NOT_FOUND for a backend 404, and for a bad id without calling the backend', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ code: 'NOT_FOUND', message: 'x' }, { status: 404 })),
	)
	expect(await getPaymentReview(STAFF_PAYMENT_ID)).toMatchObject({ ok: false, code: 'NOT_FOUND' })

	vi.stubGlobal('fetch', vi.fn())
	expect(await getPaymentReview('../x')).toMatchObject({ ok: false, code: 'NOT_FOUND' })
	expect(fetch).not.toHaveBeenCalled()
})
