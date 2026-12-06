// covers: spec 0006 child 0001 AC-7
import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { stubMatchMedia } from 'test/stubMatchMedia'
import { SUMMARY } from 'test/invoiceFixtures'
import { InvoiceList } from './InvoiceList'

const mocks = vi.hoisted(() => ({ listInvoices: vi.fn(), refresh: vi.fn(), replace: vi.fn() }))

vi.mock('actions/invoices/listInvoices', () => ({ listInvoices: mocks.listInvoices }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: mocks.refresh, replace: mocks.replace }),
	usePathname: () => '/invoices',
	useSearchParams: () => new URLSearchParams(),
}))

const page = (rows: unknown[], total = rows.length) => ({
	ok: true,
	result: rows,
	message: 'ok',
	pagination: { page: 1, limit: 20, total, totalPages: 1 },
})
const draw = async (searchParams: Record<string, string> = {}) =>
	render(await InvoiceList({ searchParams: Promise.resolve(searchParams) }))

beforeEach(() => {
	stubMatchMedia()
	mocks.listInvoices.mockReset().mockResolvedValue(page([SUMMARY]))
})

describe('with invoices', () => {
	it('shows each invoice with its number as a link, days, total and status', async () => {
		await draw()

		const row = screen.getByRole('row', { name: /INV-2026-0001/ })

		expect(within(row).getByRole('link', { name: 'INV-2026-0001' }).getAttribute('href')).toBe(
			'/invoices/0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10',
		)
		expect(within(row).getByText('Nov 1, 2026')).toBeTruthy()
		expect(within(row).getByText('Nov 30, 2026')).toBeTruthy()
		expect(within(row).getByText(/17,000\.00/)).toBeTruthy()
		expect(within(row).getByText('Open')).toBeTruthy()
	})

	it('shows a missing due date as words', async () => {
		mocks.listInvoices.mockResolvedValue(page([{ ...SUMMARY, dueAt: null }]))
		await draw()

		expect(screen.getAllByText('No due date').length).toBeGreaterThan(0)
	})

	it('has no accessibility violations', async () => {
		await draw()
		await expectNoAxeViolations()
	})
})

describe('the query it sends', () => {
	it('passes a known sort, a known status and the page, and nothing else', async () => {
		await draw({ sort: '-dueAt', status: 'PAID', page: '2', evil: 'x' })

		expect(mocks.listInvoices).toHaveBeenCalledWith({
			page: 2,
			limit: 20,
			sort: '-dueAt',
			status: 'PAID',
		})
	})

	it('drops a sort on total, an unknown status and an unknown field', async () => {
		await draw({ sort: 'total', status: 'nonsense' })

		expect(mocks.listInvoices).toHaveBeenCalledWith({ page: 1, limit: 20 })
	})
})

describe('the other states', () => {
	it('shows an empty state when the customer has no invoices at all', async () => {
		mocks.listInvoices.mockResolvedValue(page([]))
		await draw()

		expect(screen.getByText('No invoices yet')).toBeTruthy()
		expect(screen.queryByRole('table')).toBeNull()
	})

	it('keeps the table when a status filter matches nothing, so the filter can be cleared', async () => {
		mocks.listInvoices.mockResolvedValue(page([]))
		await draw({ status: 'VOID' })

		expect(screen.queryByText('No invoices yet')).toBeNull()
		expect(screen.getByRole('table')).toBeTruthy()
	})

	it('shows the retry state, and no table, when the backend cannot be reached', async () => {
		mocks.listInvoices.mockResolvedValue({
			ok: false,
			code: 'NETWORK_ERROR',
			message: 'The service could not be reached.',
		})
		await draw()

		expect(screen.getByRole('alert').textContent).toContain('We cannot load your invoices')
		expect(screen.queryByRole('table')).toBeNull()

		screen.getByRole('button', { name: /try again/i }).click()
		expect(mocks.refresh).toHaveBeenCalledTimes(1)
	})
})
