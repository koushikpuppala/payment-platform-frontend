// covers: spec 0006 child 0001 AC-2, AC-3, AC-7
import { render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { DETAIL } from 'test/invoiceFixtures'
import { InvoiceDetailView } from './InvoiceDetailView'

vi.mock('next/navigation', () => ({ usePathname: () => '/invoices/x' }))

it('shows one heading, the amounts, the service and every item', () => {
	render(<InvoiceDetailView invoice={DETAIL} />)

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByRole('heading', { level: 1, name: 'Invoice INV-2026-0001' })).toBeTruthy()
	expect(screen.getByText('Annual maintenance (ACC-1001)')).toBeTruthy()
	expect(screen.getByText('Outstanding').nextElementSibling?.textContent).toMatch(/17,000\.00/)

	const items = screen.getByRole('table', { name: 'Invoice items' })

	expect(within(items).getAllByRole('row')).toHaveLength(3)
	expect(within(items).getByText('Extra site visit')).toBeTruthy()
})

it('says so when there is no service and no due date', () => {
	render(<InvoiceDetailView invoice={{ ...DETAIL, serviceReference: null, dueAt: null }} />)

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
		/>,
	)

	expect(screen.getByText('Outstanding').nextElementSibling?.textContent).toMatch(/0\.00/)
	expect(screen.getByText('Paid')).toBeTruthy()
})

it('has no accessibility violations', async () => {
	render(<InvoiceDetailView invoice={DETAIL} />)
	await expectNoAxeViolations()
})
