// covers: AC-10
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { DataTableColumn } from 'types/dataTable'
import { DataTable } from './DataTable'

const nav = vi.hoisted(() => ({ params: new URLSearchParams(), replaced: vi.fn() }))

vi.mock('next/navigation', () => {
	const router = { replace: nav.replaced }

	return {
		useRouter: () => router,
		usePathname: () => '/payments',
		useSearchParams: () => nav.params,
	}
})

type Row = { reference: string }
const columns: DataTableColumn<Row>[] = [{ accessorKey: 'reference', header: 'Reference' }]

const table = (totalCount: number, loading = false) => (
	<DataTable columns={columns} data={[]} totalCount={totalCount} loading={loading} />
)

describe('a page past the end of a list', () => {
	beforeEach(() => {
		stubMatchMedia()
		nav.params = new URLSearchParams('page=3&status=paid')
		nav.replaced.mockClear()
	})

	it('says so and offers page 1, and does not jump on its own', () => {
		render(table(20))

		expect(screen.getByText('This page is past the end')).toBeTruthy()
		expect(screen.getByText('The list has 1 page.')).toBeTruthy()
		expect(screen.getByRole('link', { name: 'Go to page 1' }).getAttribute('href')).toBe(
			'/payments?status=paid',
		)
		expect(nav.replaced).not.toHaveBeenCalled()
	})

	it('counts the pages when there are several', () => {
		render(table(45))

		expect(screen.queryByText('This page is past the end')).toBeNull()

		nav.params = new URLSearchParams('page=9')
		render(table(45))

		expect(screen.getByText('The list has 3 pages.')).toBeTruthy()
	})

	it('shows the table state instead, and not the count, while past the end', () => {
		render(table(20))

		expect(screen.queryByRole('table')).toBeNull()
		expect(screen.queryByText(/Showing/)).toBeNull()
	})

	it('shows it when the last row of the last page is removed', () => {
		nav.params = new URLSearchParams('page=2')

		const view = render(table(21))

		expect(screen.queryByText('This page is past the end')).toBeNull()

		view.rerender(table(20))

		expect(screen.getByText('This page is past the end')).toBeTruthy()
		expect(nav.replaced).not.toHaveBeenCalled()
	})

	it.each([
		['while the rows are still loading', 20, true],
		['when the count is not known yet', 0, false],
	])('stays quiet %s', (_, count, loading) => {
		render(table(count, loading))

		expect(screen.queryByText('This page is past the end')).toBeNull()
		expect(nav.replaced).not.toHaveBeenCalled()
	})

	it('keeps a pager that leads back to a page that exists, not to another empty page', () => {
		nav.params = new URLSearchParams('page=98')
		render(table(45))

		// 45 rows at 20 a page is 3 pages, so Previous goes to page 2 and page 3 is shown as the last.
		expect(screen.getByRole('link', { name: 'Previous page' }).getAttribute('href')).toBe(
			'/payments?page=2',
		)
		expect(screen.getByRole('link', { name: 'Page 3' })).toBeTruthy()
		expect(screen.getByRole('link', { name: 'Page 2' })).toBeTruthy()
	})
})
