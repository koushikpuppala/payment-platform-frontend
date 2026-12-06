// covers: spec 0006 child 0003 AC-10
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { PAYMENT, PAYMENT_ID, PAYMENT_INVOICE_ID } from 'test/paymentFixtures'
import { PaymentStatusView } from './PaymentStatusView'

vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: vi.fn() }),
	usePathname: () => `/payments/${PAYMENT_ID}`,
}))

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
		/>,
	)

	expect(screen.getByText('Payment received')).toBeTruthy()
	expect(screen.queryByText('Waiting for confirmation')).toBeNull()
	expect(screen.queryByRole('link', { name: 'Refresh status' })).toBeNull()
})

it('says the payment failed and links back to the invoice to try again', () => {
	render(
		<PaymentStatusView
			payment={{
				...PAYMENT,
				status: 'FAILED',
				attempt: { status: 'FAILED', failureCode: 'expired' },
			}}
		/>,
	)

	expect(screen.getByText('The payment did not go through')).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Try again' }).getAttribute('href')).toBe(
		`/invoices/${PAYMENT_INVOICE_ID}`,
	)
	expect(screen.queryByRole('link', { name: 'Refresh status' })).toBeNull()
})

it('waits for confirmation while pending, with a refresh link that works without JavaScript', () => {
	render(<PaymentStatusView payment={PAYMENT} />)

	expect(screen.getByText('Waiting for confirmation')).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Refresh status' }).getAttribute('href')).toBe(
		`/payments/${PAYMENT_ID}`,
	)
})

it('shows one heading, the invoice number and the amounts', () => {
	render(<PaymentStatusView payment={PAYMENT} />)

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getAllByText('INV-2026-0001').length).toBeGreaterThan(0)
	expect(screen.getByText('Amount').nextElementSibling?.textContent).toMatch(/17,000\.00/)
})

it('has no accessibility violations in each state', async () => {
	const { rerender } = render(<PaymentStatusView payment={PAYMENT} />)

	await expectNoAxeViolations()
	rerender(<PaymentStatusView payment={{ ...PAYMENT, status: 'PAID' }} />)
	await expectNoAxeViolations()
	rerender(<PaymentStatusView payment={{ ...PAYMENT, status: 'FAILED' }} />)
	await expectNoAxeViolations()
})
