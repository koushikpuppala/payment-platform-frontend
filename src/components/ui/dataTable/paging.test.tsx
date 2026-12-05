// covers: AC-10
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useEffect, useState, useSyncExternalStore } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { DataTableColumn } from 'types/dataTable'
import { DataTable } from './DataTable'

// A live address: replace changes it and everything that reads it re-renders, as in the browser.
const store = vi.hoisted(() => {
	let query = ''
	let snapshot: URLSearchParams | undefined
	const listeners = new Set<() => void>()

	return {
		get: () => {
			snapshot ??= new URLSearchParams(query)

			return snapshot
		},
		set: (next: string) => {
			query = next
			snapshot = new URLSearchParams(next)
			for (const listener of listeners) listener()
		},
		subscribe: (listener: () => void) => {
			listeners.add(listener)

			return () => listeners.delete(listener)
		},
		history: [] as string[],
	}
})

vi.mock('next/navigation', () => {
	const router = {
		replace: (url: string) => {
			store.history.push(url)
			store.set(url.split('?')[1] ?? '')
		},
	}

	return {
		useRouter: () => router,
		usePathname: () => '/payments',
		useSearchParams: () => useSyncExternalStore(store.subscribe, store.get, store.get),
	}
})

type Row = { reference: string }
const columns: DataTableColumn<Row>[] = [
	{ accessorKey: 'reference', header: 'Reference' },
	{ accessorKey: 'status', header: 'Status' },
]

const FILTERS = [
	{
		id: 'status',
		label: 'Status',
		options: [
			{ label: 'All statuses', value: '' },
			{ label: 'Failed', value: 'failed' },
		],
	},
]

const Page = ({ withFilter }: { withFilter: boolean }) => {
	const params = useSyncExternalStore(store.subscribe, store.get, store.get)
	const page = params.get('page') ?? '1'
	const [data, setData] = useState<Row[]>([{ reference: 'P1' }])
	const [loading, setLoading] = useState(false)

	// Fetching a page takes a moment, as the real list will.
	useEffect(() => {
		setLoading(true)

		const timer = setTimeout(() => {
			setData([{ reference: `P${page}` }])
			setLoading(false)
		}, 50)

		return () => clearTimeout(timer)
	}, [page])

	return (
		<DataTable
			columns={columns}
			data={data}
			loading={loading}
			totalCount={70}
			filters={withFilter ? FILTERS : undefined}
		/>
	)
}

const pageParam = () => store.get().get('page')

describe('paging with a filter and a live address', () => {
	it.each([true, false])('goes to the next page and back (filter: %s)', async withFilter => {
		store.set('')
		store.history.length = 0
		stubMatchMedia()

		const user = userEvent.setup()

		render(<Page withFilter={withFilter} />)

		await user.click(screen.getByRole('link', { name: 'Next page' }))
		await waitFor(() => expect(pageParam()).toBe('2'))
		await new Promise(resolve => setTimeout(resolve, 150))
		expect(pageParam()).toBe('2')

		await user.click(screen.getByRole('link', { name: 'Next page' }))
		await waitFor(() => expect(pageParam()).toBe('3'))

		await user.click(screen.getByRole('link', { name: 'Previous page' }))
		await waitFor(() => expect(pageParam()).toBe('2'))
		await user.click(screen.getByRole('link', { name: 'Previous page' }))
		await waitFor(() => expect(pageParam()).toBeNull())
	})

	// React runs effects twice while developing. That must not change the address.
	it('opens on the page named in the address and leaves the address alone', async () => {
		store.set('page=3')
		store.history.length = 0
		stubMatchMedia()
		render(
			<StrictMode>
				<Page withFilter />
			</StrictMode>,
		)

		await new Promise(resolve => setTimeout(resolve, 200))

		expect(pageParam()).toBe('3')
		expect(store.history).toEqual([])
	})

	it('keeps the filter while paging', async () => {
		store.set('status=failed')
		store.history.length = 0
		stubMatchMedia()

		const user = userEvent.setup()

		render(<Page withFilter />)

		await user.click(screen.getByRole('link', { name: 'Next page' }))
		await waitFor(() => expect(store.history.at(-1)).toBe('/payments?status=failed&page=2'))
	})
})
