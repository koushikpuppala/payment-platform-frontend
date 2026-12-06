// covers: spec 0006 child 0003 AC-10, spec 0005 AC-19
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PAYMENT, PAYMENT_ID } from 'test/paymentFixtures'
import PaymentNotFound from './not-found'
import PaymentPage from './page'

const mocks = vi.hoisted(() => ({
	requireUser: vi.fn(),
	getPayment: vi.fn(),
	refresh: vi.fn(),
	notFound: vi.fn(() => {
		throw new Error('NEXT_NOT_FOUND')
	}),
}))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/payments/createPayment', () => ({ createPayment: vi.fn() }))
vi.mock('actions/payments/getPayment', () => ({ getPayment: mocks.getPayment }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: mocks.refresh }),
	usePathname: () => `/payments/${PAYMENT_ID}`,
	notFound: mocks.notFound,
}))

const USER = { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' }
const props = (id = PAYMENT_ID) =>
	({ params: Promise.resolve({ id }) }) as Parameters<typeof PaymentPage>[0]

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue(USER)
	mocks.getPayment.mockReset().mockResolvedValue({ ok: true, result: PAYMENT, message: 'ok' })
	mocks.notFound.mockClear()
})

it('shows the status the backend reports for the id in the path, never one from the address', async () => {
	render(await PaymentPage(props()))

	expect(mocks.getPayment).toHaveBeenCalledWith(PAYMENT_ID)
	expect(screen.getByText('Waiting for confirmation')).toBeTruthy()
})

it("asks for the not found page, and draws no data, when the payment is not the caller's", async () => {
	mocks.getPayment.mockResolvedValue({
		ok: false,
		code: 'NOT_FOUND',
		message: 'Payment not found.',
	})

	await expect(PaymentPage(props())).rejects.toThrow('NEXT_NOT_FOUND')
	expect(mocks.notFound).toHaveBeenCalledTimes(1)
})

it('has a not found page that says nothing about whose payment it is', () => {
	render(<PaymentNotFound />)

	expect(screen.getByText('We could not find that payment')).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Back to your invoices' }).getAttribute('href')).toBe(
		'/invoices',
	)
})

it('shows the retry state when the backend cannot be reached', async () => {
	mocks.getPayment.mockResolvedValue({ ok: false, code: 'NETWORK_ERROR', message: 'down' })
	render(await PaymentPage(props()))

	expect(screen.getByRole('alert').textContent).toContain('We cannot load this payment')
	expect(mocks.notFound).not.toHaveBeenCalled()
})

describe('the check', () => {
	it('shows the session retry state and loads nothing when the session cannot be read', async () => {
		mocks.requireUser.mockResolvedValue(null)
		render(await PaymentPage(props()))

		expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
		expect(mocks.getPayment).not.toHaveBeenCalled()
	})

	it('loads nothing for a signed out visitor: requireUser redirects', async () => {
		mocks.requireUser.mockImplementation(() => {
			throw new Error('NEXT_REDIRECT:/sign-in')
		})

		await expect(PaymentPage(props())).rejects.toThrow('NEXT_REDIRECT:/sign-in')
		expect(mocks.getPayment).not.toHaveBeenCalled()
	})
})
