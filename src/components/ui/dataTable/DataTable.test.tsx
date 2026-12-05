// covers: AC-5, AC-10, AC-14
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { ColumnAlignMeta, DataTableColumn, DataTableProps } from 'types/dataTable'
import { DataTable } from './DataTable'

const replace = vi.fn()
// The same router object on every render, as the Next hooks give.
const router = { replace }
let params = new URLSearchParams()

vi.mock('next/navigation', () => ({
	useRouter: () => router,
	usePathname: () => '/payments',
	useSearchParams: () => params,
}))

type Row = { reference: string; customer: string; amount: number; internal: string }

const RIGHT: ColumnAlignMeta = { align: 'right' }

const columns: DataTableColumn<Row>[] = [
	{ accessorKey: 'reference', header: 'Reference' },
	{ accessorKey: 'customer', header: 'Customer' },
	{ accessorKey: 'amount', header: 'Amount', meta: RIGHT },
	{ accessorKey: 'internal', header: 'Internal', enableSorting: false },
	{ id: 'actions', header: 'Actions', cell: () => <button type='button'>Open</button> },
]

const data: Row[] = [
	{ reference: 'pay_1', customer: 'Asha', amount: 100, internal: 'a' },
	{ reference: 'pay_2', customer: 'Kiran', amount: 200, internal: 'b' },
]

const FILTERS = [
	{
		id: 'status',
		label: 'Status',
		options: [
			{ label: 'All statuses', value: '' },
			{ label: 'Failed', value: 'failed' },
			{ label: 'Paid', value: 'paid' },
		],
	},
]

const setup = (props: Partial<DataTableProps<Row>> = {}, query = '') => {
	params = new URLSearchParams(query)

	const view = render(
		<DataTable columns={columns} data={data} totalCount={240} label='Payments' {...props} />,
	)

	return { ...view, user: userEvent.setup() }
}

const lastUrl = () => replace.mock.lastCall?.[0] as string

const grid = () => screen.getByRole('table')
const cards = () => screen.getByRole('list', { name: 'Payments records' })

// The footer line has its numbers in a span, so match the text of the whole line.
const footer = (line: string) =>
	screen.getByText((_, element) => element?.tagName === 'P' && element.textContent === line)

beforeEach(() => {
	replace.mockClear()
	stubMatchMedia()
})

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('DataTable', () => {
	it('shows the headers and a row for each record', () => {
		setup()

		expect(within(grid()).getAllByRole('columnheader')).toHaveLength(5)
		expect(within(grid()).getAllByRole('row')).toHaveLength(3)
		expect(within(grid()).getByText('Kiran')).toBeTruthy()
	})

	it('draws the grid and the record cards together and switches them with CSS, with no media query', () => {
		vi.stubGlobal('matchMedia', undefined)
		setup()

		expect(grid().closest('div.hidden')?.className).toContain('md:block')
		expect(cards().closest('div')?.className).toContain('md:hidden')
		expect(within(cards()).getAllByRole('listitem')).toHaveLength(2)
	})

	it('shows each record as a card with its values and its actions underneath', () => {
		setup()

		const card = within(cards()).getAllByRole('listitem')[1] as HTMLElement

		expect(within(card).getByText('Customer')).toBeTruthy()
		expect(within(card).getByText('Kiran')).toBeTruthy()
		expect(within(card).getByRole('button', { name: 'Open' })).toBeTruthy()
	})

	it('right aligns a column with that meta, heading and cells', () => {
		setup()

		expect(within(grid()).getByRole('columnheader', { name: /Amount/ }).innerHTML).toContain(
			'text-right',
		)
		expect(within(grid()).getByText('200').className).toContain('text-right')
	})

	it('counts the rows on screen out of the total', () => {
		setup()

		expect(footer('Showing 1–20 of 240 entries')).toBeTruthy()
	})

	it('counts nothing when there are no records, and says why', () => {
		setup({ data: [], totalCount: 0 })

		expect(footer('Showing 0 of 0 entries')).toBeTruthy()
		expect(within(grid()).getByText('No data found for the selected filters.')).toBeTruthy()
	})

	it('takes the page count from the total and the limit', () => {
		setup({ totalCount: 45 }, 'limit=20')

		expect(screen.getByRole('link', { name: 'Page 3' })).toBeTruthy()
		expect(screen.queryByRole('link', { name: 'Page 4' })).toBeNull()
	})

	it('offers no choice of rows per page', () => {
		setup()

		expect(screen.queryByText(/Rows per page/i)).toBeNull()
	})

	describe('the address bar', () => {
		it.each([
			['an empty address', ''],
			[
				'a full list address',
				'page=2&limit=20&sort=-amount&status=failed&from=2026-12-01&to=2026-12-05',
			],
			['an address with junk', 'page=abc&limit=9999&sort=bogus&foo=1&from=nope'],
		])('is never written when the table opens, with %s', (_, query) => {
			setup({ filters: FILTERS }, query)

			expect(replace).not.toHaveBeenCalled()
		})

		it('is not written on mount in React Strict Mode either', () => {
			params = new URLSearchParams('page=2&sort=amount')
			render(
				<StrictMode>
					<DataTable columns={columns} data={data} totalCount={240} filters={FILTERS} />
				</StrictMode>,
			)

			expect(replace).not.toHaveBeenCalled()
		})

		it('shows the state named in a list address', () => {
			setup(
				{ filters: FILTERS },
				'page=2&limit=20&sort=-amount&status=failed&from=2026-12-01&to=2026-12-05',
			)

			expect(footer('Showing 21–40 of 240 entries')).toBeTruthy()
			expect(
				within(grid())
					.getByRole('columnheader', { name: /Amount/ })
					.getAttribute('aria-sort'),
			).toBe('descending')
			expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('failed')
			expect((screen.getByLabelText('From') as HTMLInputElement).value).toBe('2026-12-01')
			expect((screen.getByLabelText('To') as HTMLInputElement).value).toBe('2026-12-05')
		})

		it('reads the address the way parseListQuery does, so the browser and the backend agree', () => {
			setup({}, 'limit=500&page=0')

			expect(footer('Showing 1–100 of 240 entries')).toBeTruthy()
		})

		it('writes the page, keeping the other parameters, with a replace that does not scroll', async () => {
			const { user } = setup({}, 'status=paid')

			await user.click(screen.getByRole('link', { name: 'Next page' }))

			await waitFor(() => expect(lastUrl()).toBe('/payments?status=paid&page=2'))
			expect(replace.mock.lastCall?.[1]).toEqual({ scroll: false })
		})

		it('drops the page parameter when it goes back to page 1', async () => {
			const { user } = setup({}, 'page=2&tab=1')

			await user.click(screen.getByRole('link', { name: 'Previous page' }))

			await waitFor(() => expect(lastUrl()).toBe('/payments?tab=1'))
		})

		it('gives the page links real addresses, so a modified click opens them in a new tab', () => {
			setup({}, 'status=paid')

			expect(screen.getByRole('link', { name: 'Page 2' }).getAttribute('href')).toBe(
				'/payments?status=paid&page=2',
			)
		})
	})

	describe('sorting', () => {
		it('writes the sort to the address, ascending, then descending with a minus, then nothing', async () => {
			const { user, unmount } = setup()

			await user.click(within(grid()).getByRole('button', { name: 'Sort by Customer' }))
			expect(lastUrl()).toBe('/payments?sort=customer')
			unmount()

			const second = setup({}, 'sort=customer')

			await second.user.click(within(grid()).getByRole('button', { name: 'Sort by Customer' }))
			expect(lastUrl()).toBe('/payments?sort=-customer')
			second.unmount()

			const third = setup({}, 'sort=-customer')

			await third.user.click(within(grid()).getByRole('button', { name: 'Sort by Customer' }))
			expect(lastUrl()).toBe('/payments')
		})

		it('says which way a column is sorted, and shows an arrow only on that column', () => {
			setup({}, 'sort=customer')

			const header = within(grid()).getByRole('columnheader', { name: /Customer/ })

			expect(header.getAttribute('aria-sort')).toBe('ascending')
			expect(header.querySelector('svg')).not.toBeNull()
			expect(
				within(grid())
					.getByRole('columnheader', { name: /Reference/ })
					.querySelector('svg'),
			).toBeNull()
		})

		it('shows no arrow anywhere when the address has no sort', () => {
			setup()

			for (const header of within(grid()).getAllByRole('columnheader')) {
				expect(header.querySelector('svg')).toBeNull()
			}
		})

		it('goes back to page 1 when the order changes', async () => {
			const { user } = setup({}, 'page=3')

			await user.click(within(grid()).getByRole('button', { name: 'Sort by Reference' }))

			expect(lastUrl()).toBe('/payments?sort=reference')
		})

		it('lets only the columns that are allowed to sort have a sort button', () => {
			setup()

			expect(within(grid()).queryByRole('button', { name: 'Sort by Internal' })).toBeNull()
			expect(within(grid()).queryByRole('button', { name: 'Sort by Actions' })).toBeNull()
			expect(within(grid()).getAllByRole('button', { name: /^Sort by/ })).toHaveLength(3)
		})

		it('ignores a sort in the address for a column that may not sort', () => {
			setup({}, 'sort=internal')

			for (const header of within(grid()).getAllByRole('columnheader')) {
				expect(['ascending', 'descending']).not.toContain(header.getAttribute('aria-sort'))
			}
		})
	})

	describe('filters and dates', () => {
		it('writes a filter to the address and goes back to page 1', async () => {
			const { user } = setup({ filters: FILTERS }, 'page=3&tab=1')

			await user.selectOptions(screen.getByLabelText('Status'), 'failed')

			expect(lastUrl()).toBe('/payments?tab=1&status=failed')
		})

		it('clears one filter with its clear button, which shows only while it is set', async () => {
			const { user, unmount } = setup({ filters: FILTERS })

			expect(screen.queryByRole('button', { name: 'Clear Status' })).toBeNull()
			unmount()

			const filtered = setup({ filters: FILTERS }, 'status=failed&tab=1')

			await filtered.user.click(screen.getByRole('button', { name: 'Clear Status' }))
			expect(lastUrl()).toBe('/payments?tab=1')
			expect(user).toBeDefined()
		})

		it('writes the dates as YYYY-MM-DD and goes back to page 1', () => {
			setup({}, 'page=2')

			fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-01' } })
			expect(lastUrl()).toBe('/payments?from=2026-12-01')
		})

		it('writes the to date next to the from date', () => {
			setup({}, 'from=2026-12-01')

			fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-05' } })
			expect(lastUrl()).toBe('/payments?from=2026-12-01&to=2026-12-05')
		})

		it('uses two native date inputs, each limited by the other', () => {
			setup({}, 'from=2026-12-01&to=2026-12-05')

			expect(screen.getByLabelText('From').getAttribute('type')).toBe('date')
			expect(screen.getByLabelText('From').getAttribute('max')).toBe('2026-12-04')
			expect(screen.getByLabelText('To').getAttribute('type')).toBe('date')
			expect(screen.getByLabelText('To').getAttribute('min')).toBe('2026-12-02')
		})

		it('clears a date when the input is emptied', () => {
			setup({}, 'from=2026-12-01&to=2026-12-05')

			fireEvent.change(screen.getByLabelText('From'), { target: { value: '' } })
			expect(lastUrl()).toBe('/payments?to=2026-12-05')
		})

		it('leaves out the date range when a page turns it off', () => {
			setup({ disableDateRange: true })

			expect(screen.queryByLabelText('From')).toBeNull()
			expect(screen.queryByLabelText('To')).toBeNull()
		})

		it('resets sort, filters, dates and the page, keeping parameters that belong to something else', async () => {
			const { user } = setup(
				{ filters: FILTERS },
				'sort=amount&status=failed&from=2026-12-01&to=2026-12-05&page=2&tab=1&limit=50',
			)

			await user.click(screen.getByRole('button', { name: 'Reset filters' }))

			expect(lastUrl()).toBe('/payments?tab=1&limit=50')
		})

		it('shows no reset button while nothing is set', () => {
			setup({ filters: FILTERS })

			expect(screen.queryByRole('button', { name: 'Reset filters' })).toBeNull()
		})

		it('does not write the address when a change leaves it as it was', async () => {
			const { user } = setup({ filters: FILTERS }, 'status=failed')

			await user.selectOptions(screen.getByLabelText('Status'), 'failed')

			expect(replace).not.toHaveBeenCalled()
		})
	})

	describe('loading', () => {
		it('shows placeholder rows and cards, and says it is busy', () => {
			setup({ loading: true })

			expect(grid().getAttribute('aria-busy')).toBe('true')
			expect(within(grid()).queryByText('Kiran')).toBeNull()
			expect(screen.queryByRole('list', { name: 'Payments records' })).toBeNull()
		})

		it('is not busy once the rows are there', () => {
			setup()

			expect(grid().getAttribute('aria-busy')).toBe('false')
		})
	})

	describe('on a phone', () => {
		it('keeps the filters and dates in a sheet behind a Filters button', async () => {
			const { user } = setup({ filters: FILTERS })

			await user.click(screen.getByRole('button', { name: 'Filters' }))

			const sheet = await screen.findByRole('dialog', { name: 'Filters' })

			expect(within(sheet).getByLabelText('Status')).toBeTruthy()
			expect(within(sheet).getByLabelText('From')).toBeTruthy()
			expect(within(sheet).getByLabelText('To')).toBeTruthy()
			await expectNoAxeViolations()
		})

		it('closes the sheet on Escape and gives focus back to the Filters button', async () => {
			const { user } = setup({ filters: FILTERS })

			await user.click(screen.getByRole('button', { name: 'Filters' }))
			await screen.findByRole('dialog', { name: 'Filters' })
			await user.keyboard('{Escape}')

			await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
			expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters' }))
		})

		it('writes a filter chosen in the sheet', async () => {
			const { user } = setup({ filters: FILTERS })

			await user.click(screen.getByRole('button', { name: 'Filters' }))

			const sheet = await screen.findByRole('dialog', { name: 'Filters' })

			await user.selectOptions(within(sheet).getByLabelText('Status'), 'paid')
			expect(lastUrl()).toBe('/payments?status=paid')
		})

		it('has no Filters button when there is nothing to filter by', () => {
			setup({ disableDateRange: true })

			expect(screen.queryByRole('button', { name: 'Filters' })).toBeNull()
		})
	})

	it('shows the toolbar actions the page gives', () => {
		setup({ toolbarActions: <button type='button'>Export</button> })

		expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy()
	})

	it('has no accessibility violations', async () => {
		setup(
			{ filters: FILTERS, toolbarActions: <button type='button'>Export</button> },
			'sort=customer&status=paid',
		)

		await expectNoAxeViolations()
	})
})

describe('DataTable edge cases', () => {
	it('shows as many placeholder rows as the limit while loading, and never more than ten', () => {
		const small = setup({ loading: true }, 'limit=3')

		expect(within(grid()).getAllByRole('row')).toHaveLength(1 + 3)
		small.unmount()

		setup({ loading: true }, 'limit=50')

		expect(within(grid()).getAllByRole('row')).toHaveLength(1 + 10)
	})

	it('shows at most five placeholder cards while loading', () => {
		const small = setup({ loading: true }, 'limit=3')

		expect(document.querySelectorAll('div[aria-busy=true] > div')).toHaveLength(3)
		small.unmount()

		setup({ loading: true }, 'limit=50')

		expect(document.querySelectorAll('div[aria-busy=true] > div')).toHaveLength(5)
	})

	it('shows the empty message on the cards, and the empty row spans every column in the grid', () => {
		setup({ data: [], totalCount: 0 })

		expect(screen.getAllByText('No data found for the selected filters.')).toHaveLength(2)
		expect(within(grid()).getByRole('cell').getAttribute('colspan')).toBe('5')
	})

	it('centres a column that asks for it, heading and cells', () => {
		const centred: DataTableColumn<Row>[] = [
			{ accessorKey: 'reference', header: 'Reference', meta: { align: 'center' } },
		]

		setup({ columns: centred })

		expect(within(grid()).getByRole('columnheader').innerHTML).toContain('justify-center')
		expect(within(grid()).getByText('pay_1').className).toContain('text-center')
	})

	it('writes the sort when the sort button is used from the keyboard', async () => {
		const { user } = setup()
		const button = within(grid()).getByRole('button', { name: 'Sort by Customer' })

		button.focus()
		await user.keyboard('{Enter}')
		expect(lastUrl()).toBe('/payments?sort=customer')
	})

	it('names a sort button and a card label in words when the header is a function, not as code', () => {
		const custom: DataTableColumn<Row>[] = [{ accessorKey: 'customer', header: () => 'Customer' }]

		setup({ columns: custom })

		const label = within(grid())
			.getByRole('button', { name: /^Sort by/ })
			.getAttribute('aria-label')

		expect(label).not.toMatch(/=>|function|\{/)
		for (const term of within(cards()).getAllByRole('term')) {
			expect(term.textContent).not.toMatch(/=>|function|\{/)
		}
	})

	describe('the phone filter sheet', () => {
		const openSheet = async (query = '') => {
			const view = setup({ filters: FILTERS }, query)

			await view.user.click(screen.getByRole('button', { name: 'Filters' }))

			return { ...view, sheet: await screen.findByRole('dialog', { name: 'Filters' }) }
		}

		it('resets the filters from inside the sheet, keeping the other parameters', async () => {
			const { user, sheet } = await openSheet('status=failed&tab=1')

			await user.click(within(sheet).getByRole('button', { name: 'Reset filters' }))

			expect(lastUrl()).toBe('/payments?tab=1')
		})

		it('has no reset button in the sheet while nothing is set', async () => {
			const { sheet } = await openSheet()

			expect(within(sheet).queryByRole('button', { name: 'Reset filters' })).toBeNull()
		})

		it('closes on Show results and on the close button, each time returning focus to Filters', async () => {
			const { user, sheet } = await openSheet()

			await user.click(within(sheet).getByRole('button', { name: 'Show results' }))
			await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
			expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters' }))

			await user.click(screen.getByRole('button', { name: 'Filters' }))
			await user.click(await screen.findByRole('button', { name: 'Close filters' }))
			await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
			expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters' }))
		})
	})
})

describe('DataTable with a date range the backend call drops', () => {
	it.each([
		['the same day twice', 'from=2026-12-05&to=2026-12-05'],
		['from after to', 'from=2026-12-06&to=2026-12-05'],
		['an impossible day', 'from=2026-02-31'],
	])('shows empty inputs and no reset button for %s', (_, query) => {
		setup({}, query)

		expect((screen.getByLabelText('From') as HTMLInputElement).value).toBe('')
		expect((screen.getByLabelText('To') as HTMLInputElement).value).toBe('')
		expect(screen.queryByRole('button', { name: 'Reset filters' })).toBeNull()
	})

	it('shows a page past the safe number range as page 1', () => {
		setup({}, 'page=99999999999999999999')

		expect(footer('Showing 1–20 of 240 entries')).toBeTruthy()
	})
})
