// covers: spec 0006 child 0003 AC-10
import { afterEach, expect, it, vi } from 'vitest'
import { PAYMENT_ID } from 'test/paymentFixtures'
import { getPayment } from './getPayment'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

afterEach(() => vi.unstubAllGlobals())

it('asks the backend for that one payment', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: { paymentId: PAYMENT_ID } })),
	)

	const result = await getPayment(PAYMENT_ID)
	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	expect(new URL(request.url).pathname).toBe(`/api/v1/payments/${PAYMENT_ID}`)
	expect(result).toMatchObject({ ok: true, result: { paymentId: PAYMENT_ID } })
})

it('answers NOT_FOUND for the backend 404', async () => {
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json({ code: 'NOT_FOUND', message: 'Payment not found.' }, { status: 404 }),
			),
	)

	expect(await getPayment(PAYMENT_ID)).toMatchObject({ ok: false, code: 'NOT_FOUND' })
})

it('answers NOT_FOUND for an id that is not a uuid, without calling the backend', async () => {
	vi.stubGlobal('fetch', vi.fn())

	expect(await getPayment('../../x')).toMatchObject({ ok: false, code: 'NOT_FOUND' })
	expect(fetch).not.toHaveBeenCalled()
})
