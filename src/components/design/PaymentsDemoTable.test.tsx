// covers: AC-10
import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import { DEMO_PAYMENTS, DEMO_SORTABLE } from './paymentFixtures'
import { PaymentsDemoTable } from './PaymentsDemoTable'

vi.mock('next/navigation', () => ({
	useRouter: () => ({ replace: vi.fn() }),
	usePathname: () => '/design/table',
	useSearchParams: () => new URLSearchParams(),
}))

beforeEach(() => {
	stubMatchMedia()
})

const draw = () => render(<PaymentsDemoTable rows={DEMO_PAYMENTS.slice(0, 3)} totalCount={47} />)

describe('PaymentsDemoTable', () => {
	it('lets exactly the columns of the sort allowlist sort, and no other', () => {
		draw()

		const sortable = within(screen.getByRole('table', { name: 'Payments' }))
			.getAllByRole('button', { name: /^Sort by/ })
			.map(button => button.getAttribute('aria-label'))

		expect(sortable).toEqual([
			'Sort by Reference',
			'Sort by Customer',
			'Sort by Amount',
			'Sort by Created',
		])
		expect(DEMO_SORTABLE.length).toBe(sortable.length)
	})

	it('draws a status badge and a formatted amount in each row, and the actions column', () => {
		draw()

		const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)

		expect(rows).toHaveLength(3)

		for (const row of rows) {
			expect(row.querySelector('svg')).not.toBeNull()
			expect(row.textContent).toMatch(/[₹$]/)
			expect(within(row).getByRole('button', { name: 'Open' })).toBeTruthy()
		}
	})

	it('offers a status filter with an all option first, and the export action', () => {
		draw()

		const status = screen.getByLabelText('Status') as HTMLSelectElement

		expect([...status.options].map(option => option.value)).toEqual([
			'',
			'paid',
			'pending',
			'failed',
			'cancelled',
		])
		expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy()
	})

	it('counts from the total it was given, not from the rows on the page', () => {
		draw()

		expect(
			screen.getByText(
				(_, element) =>
					element?.tagName === 'P' && element.textContent === 'Showing 1–20 of 47 entries',
			),
		).toBeTruthy()
	})
})
