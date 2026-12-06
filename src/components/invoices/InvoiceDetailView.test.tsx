// covers: spec 0006 child 0001 AC-2, AC-3, AC-7, spec 0006 child 0002 AC-8
import { render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { DETAIL } from 'test/invoiceFixtures'
import { InvoiceDetailView } from './InvoiceDetailView'

vi.mock('next/navigation', () => ({ usePathname: () => '/invoices/x' }))
vi.mock('actions/payments/createPayment', () => ({ createPayment: vi.fn() }))

const KEY = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'

it('shows one heading, the amounts, the service and every item', () => {
	render(<InvoiceDetailView invoice={DETAIL} idempotencyKey={KEY} />)

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByRole('heading', { level: 1, name: 'Invoice INV-2026-0001' })).toBeTruthy()
	expect(screen.getByText('Annual maintenance (ACC-1001)')).toBeTruthy()
	expect(screen.getByText('Outstanding').nextElementSibling?.textContent).toMatch(/17,000\.00/)

	const items = screen.getByRole('table', { name: 'Invoice items' })

	expect(within(items).getAllByRole('row')).toHaveLength(3)
	expect(within(items).getByText('Extra site visit')).toBeTruthy()
})

it('says so when there is no service and no due date', () => {
	render(
		<InvoiceDetailView
			invoice={{ ...DETAIL, serviceReference: null, dueAt: null }}
			idempotencyKey={KEY}
		/>,
	)

	expect(screen.getByText('None')).toBeTruthy()
	expect(screen.getByText('No due date')).toBeTruthy()
})

it('shows outstanding 0 for a paid invoice', () => {
	render(
		<InvoiceDetailView
			invoice={{
				...DETAIL,
				status: 'PAID',
				allocated: DETAIL.total,
				outstanding: { amount: 0, currency: 'INR' },
			}}
			idempotencyKey={KEY}
		/>,
	)

	expect(screen.getByText('Outstanding').nextElementSibling?.textContent).toMatch(/0\.00/)
	expect(screen.getByText('Paid')).toBeTruthy()
})

it('has no accessibility violations', async () => {
	render(<InvoiceDetailView invoice={DETAIL} idempotencyKey={KEY} />)
	await expectNoAxeViolations()
})

it('shows the Pay button, with the invoice id and the key hidden, only for an open invoice with money outstanding', () => {
	const { container } = render(<InvoiceDetailView invoice={DETAIL} idempotencyKey={KEY} />)

	expect(screen.getByRole('button', { name: 'Pay now' })).toBeTruthy()
	expect((container.querySelector('input[name=invoiceId]') as HTMLInputElement).value).toBe(
		DETAIL.id,
	)
	expect((container.querySelector('input[name=idempotencyKey]') as HTMLInputElement).value).toBe(
		KEY,
	)
})

it.each([
	['paid', { status: 'PAID' as const }],
	['void', { status: 'VOID' as const }],
	['credited', { status: 'CREDITED' as const }],
	['open with nothing outstanding', { outstanding: { amount: 0, currency: 'INR' as const } }],
])('shows no Pay button for an invoice that is %s', (_name, change) => {
	render(<InvoiceDetailView invoice={{ ...DETAIL, ...change }} idempotencyKey={KEY} />)

	expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull()
})
