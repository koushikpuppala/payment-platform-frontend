// covers: spec 0008 G-AC-1, G-AC-4
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { ATTEMPT, REVIEW, STAFF_PAYMENT_ID } from 'test/staffPaymentFixtures'
import AdminPaymentPage from './page'

const mocks = vi.hoisted(() => ({
	requireUser: vi.fn(),
	getPaymentReview: vi.fn(),
	notFound: vi.fn(() => {
		throw new Error('NEXT_NOT_FOUND')
	}),
}))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/staffPayments/getPaymentReview', () => ({
	getPaymentReview: mocks.getPaymentReview,
}))
vi.mock('actions/admin/reconcilePayment', () => ({ reconcilePayment: vi.fn() }))
vi.mock('actions/admin/createRefund', () => ({ createRefund: vi.fn() }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: vi.fn() }),
	usePathname: () => '/admin/payments/x',
	notFound: mocks.notFound,
}))

const props = { params: Promise.resolve({ id: STAFF_PAYMENT_ID }) } as Parameters<
	typeof AdminPaymentPage
>[0]

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue({ id: 'u', role: 'admin' })
	mocks.getPaymentReview.mockReset().mockResolvedValue({ ok: true, result: REVIEW, message: 'ok' })
})

it('checks for admin, shows the review, and offers a refund only when an attempt succeeded', async () => {
	const { rerender } = render(await AdminPaymentPage(props))

	expect(mocks.requireUser).toHaveBeenCalledWith({ roles: ['admin'] })
	expect(screen.getByRole('heading', { level: 1, name: 'Payment for INV-A' })).toBeTruthy()
	expect(screen.queryByRole('form', { name: 'Refund' })).toBeNull()

	mocks.getPaymentReview.mockResolvedValue({
		ok: true,
		message: 'ok',
		result: {
			...REVIEW,
			status: 'PAID',
			attempts: [{ ...ATTEMPT, status: 'SUCCEEDED' }],
		},
	})
	rerender(await AdminPaymentPage(props))
	expect(screen.getByRole('form', { name: 'Refund' })).toBeTruthy()
})

it('shows the Reconcile button only while the payment is pending', async () => {
	mocks.getPaymentReview.mockResolvedValue({
		ok: true,
		message: 'ok',
		result: { ...REVIEW, status: 'PENDING' },
	})
	render(await AdminPaymentPage(props))

	expect(screen.getByRole('button', { name: 'Reconcile with the provider' })).toBeTruthy()
})

it('asks for the not found page for a missing payment', async () => {
	mocks.getPaymentReview.mockResolvedValue({ ok: false, code: 'NOT_FOUND', message: 'x' })

	await expect(AdminPaymentPage(props)).rejects.toThrow('NEXT_NOT_FOUND')
})
