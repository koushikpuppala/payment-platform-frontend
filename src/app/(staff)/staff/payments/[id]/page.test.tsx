// covers: spec 0007 child 0003 AC-7, spec 0005 AC-19
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { REVIEW, STAFF_PAYMENT_ID } from 'test/staffPaymentFixtures'
import StaffPaymentPage from './page'

const mocks = vi.hoisted(() => ({
	requireUser: vi.fn(),
	getPaymentReview: vi.fn(),
	notFound: vi.fn(() => {
		throw new Error('NEXT_NOT_FOUND')
	}),
}))

vi.mock('actions/admin/createRefund', () => ({ createRefund: vi.fn() }))
vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/staffPayments/getPaymentReview', () => ({
	getPaymentReview: mocks.getPaymentReview,
}))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: vi.fn() }),
	usePathname: () => '/staff/payments/x',
	notFound: mocks.notFound,
}))

const props = { params: Promise.resolve({ id: STAFF_PAYMENT_ID }) } as Parameters<
	typeof StaffPaymentPage
>[0]

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue({ id: 'u', role: 'staff' })
	mocks.getPaymentReview.mockReset().mockResolvedValue({ ok: true, result: REVIEW, message: 'ok' })
})

it('checks for staff first, then shows the review', async () => {
	render(await StaffPaymentPage(props))

	expect(mocks.requireUser).toHaveBeenCalledWith({ roles: ['staff'] })
	expect(screen.getByRole('heading', { level: 1, name: 'Payment for INV-A' })).toBeTruthy()
})

it('asks for the not found page when the payment is out of branch, and loads nothing without a session', async () => {
	mocks.getPaymentReview.mockResolvedValue({ ok: false, code: 'NOT_FOUND', message: 'x' })
	await expect(StaffPaymentPage(props)).rejects.toThrow('NEXT_NOT_FOUND')

	mocks.requireUser.mockResolvedValue(null)
	mocks.getPaymentReview.mockClear()
	render(await StaffPaymentPage(props))

	expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
	expect(mocks.getPaymentReview).not.toHaveBeenCalled()
})

it('offers a refund form when the payment has a succeeded attempt, because staff may refund (spec 0008 F-AC-5)', async () => {
	const succeeded = {
		...REVIEW,
		attempts: REVIEW.attempts.map(a => ({ ...a, status: 'SUCCEEDED' as const })),
	}

	mocks.getPaymentReview.mockResolvedValue({ ok: true, result: succeeded, message: 'ok' })
	render(await StaffPaymentPage(props))

	expect(screen.getByRole('form', { name: 'Refund' })).toBeTruthy()
})
