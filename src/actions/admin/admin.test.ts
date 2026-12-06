// covers: spec 0008 G-AC-1, G-AC-3
import { afterEach, expect, it, vi } from 'vitest'
import { createRefund } from './createRefund'
import { reconcilePayment } from './reconcilePayment'
import { updateGateway } from './updateGateway'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const PAYMENT = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c99'
const ATTEMPT = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c55'
const KEY = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'
const form = (values: Record<string, string>) => {
	const data = new FormData()

	for (const [name, value] of Object.entries(values)) data.set(name, value)

	return data
}
const answer = (status = 200, body: object = { message: 'ok', result: null }) =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body, { status })))
const sent = async () => {
	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	return {
		path: new URL(request.url).pathname,
		method: request.method,
		body: await request
			.clone()
			.json()
			.catch(() => null),
		headers: request.headers,
	}
}

afterEach(() => vi.unstubAllGlobals())

it('sends the gateway change as a PUT, with weight 0 for a disabled gateway', async () => {
	answer()
	expect(
		await updateGateway({}, form({ gateway: 'RAZORPAY', enabled: 'on', weight: '40' })),
	).toEqual({ done: true })
	expect(await sent()).toMatchObject({
		path: '/api/v1/gateways/RAZORPAY',
		method: 'PUT',
		body: { enabled: true, weight: 40 },
	})

	answer()
	await updateGateway({}, form({ gateway: 'RAZORPAY', weight: '40' }))
	expect((await sent()).body).toEqual({ enabled: false, weight: 0 })
})

it('refuses an enabled gateway with weight 0 and an unknown gateway without calling the backend', async () => {
	vi.stubGlobal('fetch', vi.fn())

	expect(
		(await updateGateway({}, form({ gateway: 'STRIPE', enabled: 'on', weight: '0' }))).fieldErrors
			?.weight,
	).toBeTruthy()
	expect(
		(await updateGateway({}, form({ gateway: 'EVIL', enabled: 'on', weight: '5' }))).fieldErrors,
	).toBeTruthy()
	expect(fetch).not.toHaveBeenCalled()
})

it('shows a plain message for a backend refusal of a gateway change', async () => {
	answer(422, {
		code: 'UNPROCESSABLE',
		message: 'The last enabled gateway cannot be switched off.',
	})

	const state = await updateGateway({}, form({ gateway: 'STRIPE', weight: '0' }))

	expect(state.error?.message).toBe('The last enabled gateway cannot be switched off.')
})

it('reconciles by payment id, and refuses a bad id without calling', async () => {
	answer(200, {
		message: 'ok',
		result: { attemptId: PAYMENT, paymentId: PAYMENT, result: 'pending' },
	})
	expect(await reconcilePayment({}, form({ paymentId: PAYMENT }))).toEqual({
		done: true,
		outcome: 'The provider says this payment is still open. Nothing changed.',
	})
	expect((await sent()).path).toBe(`/api/v1/payments/${PAYMENT}/reconcile`)

	vi.stubGlobal('fetch', vi.fn())
	expect((await reconcilePayment({}, form({ paymentId: '../x' }))).error?.code).toBe(
		'VALIDATION_FAILED',
	)
	expect(fetch).not.toHaveBeenCalled()
})

it('sends a refund with the amount in whole minor units and the idempotency key', async () => {
	answer(201)
	expect(
		await createRefund(
			{},
			form({
				paymentId: PAYMENT,
				attemptId: ATTEMPT,
				amount: '250.50',
				reason: 'CUSTOMER_REQUEST',
				idempotencyKey: KEY,
			}),
		),
	).toEqual({ done: true })

	const request = await sent()

	expect(request.path).toBe('/api/v1/refunds')
	expect(request.headers.get('Idempotency-Key')).toBe(KEY)
	expect(request.body).toEqual({
		paymentId: PAYMENT,
		attemptId: ATTEMPT,
		amount: 25_050,
		reason: 'CUSTOMER_REQUEST',
	})
})

it('refuses a bad amount or reason without calling, and explains a refund over the cap', async () => {
	vi.stubGlobal('fetch', vi.fn())

	const bad = await createRefund(
		{},
		form({
			paymentId: PAYMENT,
			attemptId: ATTEMPT,
			amount: '1.234',
			reason: 'CUSTOMER_REQUEST',
			idempotencyKey: KEY,
		}),
	)

	expect(bad.fieldErrors?.amount).toBeTruthy()
	expect(
		(
			await createRefund(
				{},
				form({
					paymentId: PAYMENT,
					attemptId: ATTEMPT,
					amount: '5',
					reason: 'FREE_MONEY',
					idempotencyKey: KEY,
				}),
			)
		).fieldErrors?.reason,
	).toBeTruthy()
	expect(fetch).not.toHaveBeenCalled()

	answer(422, { code: 'REFUND_EXCEEDS_REFUNDABLE', message: 'raw' })

	const over = await createRefund(
		{},
		form({
			paymentId: PAYMENT,
			attemptId: ATTEMPT,
			amount: '5',
			reason: 'OTHER',
			idempotencyKey: KEY,
		}),
	)

	expect(over.error?.message).toMatch(/more than can still be refunded/)
	expect(over.error?.message).not.toBe('raw')
})
