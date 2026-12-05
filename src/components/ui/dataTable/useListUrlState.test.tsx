// covers: AC-10, AC-14
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DataTableColumn, TableFilter } from 'types/dataTable'
import { useListUrlState } from './useListUrlState'

const replace = vi.fn()
const router = { replace }
let params = new URLSearchParams()

vi.mock('next/navigation', () => ({
	useRouter: () => router,
	usePathname: () => '/payments',
	useSearchParams: () => params,
}))

type Row = { reference: string }

const columns: DataTableColumn<Row>[] = [
	{ accessorKey: 'reference', header: 'Reference' },
	{ accessorKey: 'customer', header: 'Customer' },
	{ accessorKey: 'internal', header: 'Internal', enableSorting: false },
]

const filters: TableFilter[] = [
	{
		id: 'status',
		label: 'Status',
		options: [
			{ label: 'All', value: '' },
			{ label: 'Failed', value: 'failed' },
		],
	},
]

const setup = (query = '') => {
	params = new URLSearchParams(query)

	return renderHook(() => useListUrlState({ columns, data: [], totalCount: 240, filters }))
}

const lastUrl = () => replace.mock.lastCall?.[0] as string

beforeEach(() => {
	replace.mockClear()
})

describe('useListUrlState reads the address bar', () => {
	it('gives page 1, limit 20 and nothing set for an empty address, and writes nothing', () => {
		const { result } = setup()

		expect(result.current).toMatchObject({
			page: 1,
			limit: 20,
			from: '',
			to: '',
			filterValues: { status: '' },
			hasActiveFilters: false,
			isPending: false,
		})
		expect(replace).not.toHaveBeenCalled()
	})

	it('reads page, limit, sort, a filter and two dates the way parseListQuery does', () => {
		const { result } = setup(
			'page=3&limit=50&sort=-customer&status=failed&from=2026-12-01&to=2026-12-05',
		)

		expect(result.current).toMatchObject({
			page: 3,
			limit: 50,
			from: '2026-12-01',
			to: '2026-12-05',
			filterValues: { status: 'failed' },
			hasActiveFilters: true,
		})
		expect(result.current.table.options.state?.sorting).toEqual([{ id: 'customer', desc: true }])
		expect(result.current.table.options.state?.pagination).toEqual({ pageIndex: 2, pageSize: 50 })
	})

	it('clamps a limit over 100 and ignores a sort on a column that may not sort', () => {
		const { result } = setup('limit=9999&sort=internal')

		expect(result.current.limit).toBe(100)
		expect(result.current.table.options.state?.sorting).toEqual([])
	})

	it('shows a date only when it is written as YYYY-MM-DD', () => {
		const { result } = setup('from=yesterday&to=12/05/2026')

		expect(result.current.from).toBe('')
		expect(result.current.to).toBe('')
	})

	it('counts a sort alone as an active view, so the reset button shows', () => {
		expect(setup('sort=reference').result.current.hasActiveFilters).toBe(true)
	})

	it('takes the page count from the total: the table knows the row count', () => {
		expect(setup().result.current.table.getRowCount()).toBe(240)
	})
})

describe('useListUrlState writes only when asked', () => {
	it('writes a page, keeps the other parameters, and drops the key at page 1', () => {
		const { result } = setup('status=failed&tab=1')

		act(() => result.current.setPage(3))
		expect(lastUrl()).toBe('/payments?status=failed&tab=1&page=3')
		expect(replace.mock.lastCall?.[1]).toEqual({ scroll: false })

		const back = setup('page=3&tab=1')

		act(() => back.result.current.setPage(1))
		expect(lastUrl()).toBe('/payments?tab=1')
	})

	it('goes back to page 1 when a filter, the dates or the sort change', () => {
		const filter = setup('page=4')

		act(() => filter.result.current.setFilter('status', 'failed'))
		expect(lastUrl()).toBe('/payments?status=failed')

		const dates = setup('page=4')

		act(() => dates.result.current.setDates('2026-12-01', '2026-12-05'))
		expect(lastUrl()).toBe('/payments?from=2026-12-01&to=2026-12-05')

		const sort = setup('page=4')

		act(() => sort.result.current.table.setSorting([{ id: 'reference', desc: false }]))
		expect(lastUrl()).toBe('/payments?sort=reference')
	})

	it('writes a descending sort with a leading minus, and removes the sort when it is cleared', () => {
		const { result } = setup('sort=reference')

		act(() => result.current.table.setSorting([{ id: 'reference', desc: true }]))
		expect(lastUrl()).toBe('/payments?sort=-reference')

		act(() => result.current.table.setSorting([]))
		expect(lastUrl()).toBe('/payments')
	})

	it('removes a filter set to the empty value, and one date when only that one is emptied', () => {
		const filter = setup('status=failed')

		act(() => filter.result.current.setFilter('status', ''))
		expect(lastUrl()).toBe('/payments')

		const dates = setup('from=2026-12-01&to=2026-12-05')

		act(() => dates.result.current.setDates('', '2026-12-05'))
		expect(lastUrl()).toBe('/payments?to=2026-12-05')

		act(() => dates.result.current.setDates('', ''))
		expect(lastUrl()).toBe('/payments')
	})

	it('writes nothing when the change leaves the address as it was', () => {
		const filter = setup('status=failed')

		act(() => filter.result.current.setFilter('status', 'failed'))

		const page = setup('status=failed&page=2')

		act(() => page.result.current.setPage(2))

		expect(replace).not.toHaveBeenCalled()
	})

	it('clears sort, filters, dates and page, and keeps limit and unrelated parameters', () => {
		const { result } = setup(
			'sort=-reference&status=failed&from=2026-12-01&to=2026-12-05&page=2&limit=50&tab=1',
		)

		act(() => result.current.clear())

		expect(lastUrl()).toBe('/payments?limit=50&tab=1')
	})

	it('builds the address of any page with the other parameters kept', () => {
		const { result } = setup('status=failed&page=2')

		expect(result.current.hrefForPage(1)).toBe('/payments?status=failed')
		expect(result.current.hrefForPage(5)).toBe('/payments?status=failed&page=5')
	})

	it('builds a page address without a question mark when nothing else is set', () => {
		expect(setup().result.current.hrefForPage(1)).toBe('/payments')
	})

	it.each([
		['from after to', 'from=2026-12-06&to=2026-12-05'],
		['the same day twice, which parseListQuery drops', 'from=2026-12-05&to=2026-12-05'],
		['an impossible from day alone', 'from=2026-02-31'],
		['an impossible to day alone', 'to=2026-02-31'],
	])(
		'shows no dates and no active filter for %s, because the backend call drops them too',
		(_, query) => {
			const { result } = setup(query)

			expect(result.current.from).toBe('')
			expect(result.current.to).toBe('')
			expect(result.current.hasActiveFilters).toBe(false)
		},
	)

	it('keeps the good date when only the other one is impossible', () => {
		const { result } = setup('from=2026-02-31&to=2026-12-05')

		expect(result.current).toMatchObject({ from: '', to: '2026-12-05', hasActiveFilters: true })
	})

	it('keeps showing a valid range, which the backend call uses', () => {
		const { result } = setup('from=2026-12-01&to=2026-12-05')

		expect(result.current).toMatchObject({
			from: '2026-12-01',
			to: '2026-12-05',
			hasActiveFilters: true,
		})
	})
})

describe('useListUrlState with numbers no list has', () => {
	it('reads a page past the safe number range as page 1', () => {
		expect(setup('page=99999999999999999999').result.current.page).toBe(1)
	})

	it('reads leading zeros as the number they spell', () => {
		expect(setup('page=007&limit=0030').result.current).toMatchObject({ page: 7, limit: 30 })
	})
})
