// covers: spec 0006 child 0003 AC-10, spec 0008 D-AC-4
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { PAYMENT, PAYMENT_ID, PAYMENT_INVOICE_ID } from 'test/paymentFixtures'
import { PaymentStatusView } from './PaymentStatusView'

vi.mock('actions/payments/createPayment', () => ({ createPayment: vi.fn() }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: vi.fn() }),
	usePathname: () => `/payments/${PAYMENT_ID}`,
}))

const KEY = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'

it('says Payment received for a paid payment, with no polling', () => {
	render(
		<PaymentStatusView
			payment={{
				...PAYMENT,
				status: 'PAID',
				invoice: {
					...PAYMENT.invoice,
					status: 'PAID',
					outstanding: { amount: 0, currency: 'INR' },
				},
				attempt: { status: 'SUCCEEDED', failureCode: null },
			}}
			idempotencyKey={KEY}
		/>,
	)

	expect(screen.getByText('Payment received')).toBeTruthy()
	expect(screen.queryByText('Waiting for confirmation')).toBeNull()
	expect(screen.queryByRole('link', { name: 'Refresh status' })).toBeNull()
})

it('says the payment failed and offers a Try again button with a hidden invoice id and key', () => {
	const { container } = render(
		<PaymentStatusView
			payment={{
				...PAYMENT,
				status: 'FAILED',
				attempt: { status: 'FAILED', failureCode: 'expired' },
			}}
			idempotencyKey={KEY}
		/>,
	)

	expect(screen.getByText('The payment did not go through')).toBeTruthy()
	expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
	expect((container.querySelector('input[name=invoiceId]') as HTMLInputElement).value).toBe(
		PAYMENT_INVOICE_ID,
	)
	expect((container.querySelector('input[name=idempotencyKey]') as HTMLInputElement).value).toBe(
		KEY,
	)
	expect(screen.queryByRole('link', { name: 'Refresh status' })).toBeNull()
})

it('links back to the invoice instead of a button when the invoice can no longer be paid', () => {
	render(
		<PaymentStatusView
			payment={{
				...PAYMENT,
				status: 'FAILED',
				invoice: { ...PAYMENT.invoice, status: 'PAID' },
			}}
			idempotencyKey={KEY}
		/>,
	)

	expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
	expect(screen.getByRole('link', { name: 'Back to the invoice' }).getAttribute('href')).toBe(
		`/invoices/${PAYMENT_INVOICE_ID}`,
	)
})

it('waits for confirmation while pending, with a refresh link that works without JavaScript', () => {
	render(<PaymentStatusView payment={PAYMENT} idempotencyKey={KEY} />)

	expect(screen.getByText('Waiting for confirmation')).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Refresh status' }).getAttribute('href')).toBe(
		`/payments/${PAYMENT_ID}`,
	)
})

it('shows one heading, the invoice number and the amounts', () => {
	render(<PaymentStatusView payment={PAYMENT} idempotencyKey={KEY} />)

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getAllByText('INV-2026-0001').length).toBeGreaterThan(0)
	expect(screen.getByText('Amount').nextElementSibling?.textContent).toMatch(/17,000\.00/)
})

it('has no accessibility violations in each state', async () => {
	const { rerender } = render(<PaymentStatusView payment={PAYMENT} idempotencyKey={KEY} />)

	await expectNoAxeViolations()
	rerender(<PaymentStatusView payment={{ ...PAYMENT, status: 'PAID' }} idempotencyKey={KEY} />)
	await expectNoAxeViolations()
	rerender(<PaymentStatusView payment={{ ...PAYMENT, status: 'FAILED' }} idempotencyKey={KEY} />)
	await expectNoAxeViolations()
})
