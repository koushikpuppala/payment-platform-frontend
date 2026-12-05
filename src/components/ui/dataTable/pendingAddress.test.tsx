// covers: AC-10
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { startTransition, Suspense, use, useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { DataTableColumn, TableFilter } from 'types/dataTable'
import { DataTable } from './DataTable'

// A router like the real one: `replace` starts a navigation, and the address the page reads only
// changes once the navigation has landed. Until then `useSearchParams` keeps the old address.
const nav = vi.hoisted(() => ({
	current: new URLSearchParams(),
	navigate: (_href: string) => {},
	hrefs: [] as string[],
}))

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		replace: (href: string) => {
			nav.hrefs.push(href)
			nav.navigate(href)
		},
	}),
	usePathname: () => '/payments',
	useSearchParams: () => nav.current,
}))

type Row = { reference: string }
const columns: DataTableColumn<Row>[] = [{ accessorKey: 'reference', header: 'Reference' }]

const choices = (all: string, ...values: string[]) => [
	{ label: all, value: '' },
	...values.map(value => ({ label: value, value })),
]

const FILTERS: TableFilter[] = [
	{ id: 'status', label: 'Status', options: choices('All statuses', 'failed', 'paid') },
	{ id: 'gateway', label: 'Gateway', options: choices('All gateways', 'stripe', 'razorpay') },
]

const LANDING_MS = 400

const Page = ({ promise }: { promise: Promise<string> }) => {
	nav.current = new URLSearchParams(use(promise))

	return <DataTable columns={columns} data={[]} totalCount={0} filters={FILTERS} />
}

// A fulfilled promise is read by `use` at once, without suspending.
const landed = (search: string): Promise<string> =>
	Object.assign(Promise.resolve(search), { status: 'fulfilled', value: search })

const Harness = () => {
	const [promise, setPromise] = useState<Promise<string>>(() => landed(''))

	// The navigation starts inside a transition and suspends the page until the server answers, which
	// keeps the transition pending while the address the page reads stays as it was.
	nav.navigate = href =>
		startTransition(() =>
			setPromise(
				new Promise(resolve => setTimeout(() => resolve(href.split('?')[1] ?? ''), LANDING_MS)),
			),
		)

	return (
		<Suspense fallback={<p>opening</p>}>
			<Page promise={promise} />
		</Suspense>
	)
}

const open = async () => {
	render(<Harness />)
	await screen.findByLabelText('Status')

	return userEvent.setup()
}

beforeEach(() => {
	stubMatchMedia()
	nav.current = new URLSearchParams()
	nav.hrefs.length = 0
})

describe('a list whose navigation takes a moment to land', () => {
	it('keeps both changes when a second filter is chosen before the first has landed', async () => {
		const user = await open()

		await user.selectOptions(screen.getByLabelText('Status'), 'failed')
		await user.selectOptions(screen.getByLabelText('Gateway'), 'stripe')

		await waitFor(() => expect(nav.current.toString()).toBe('status=failed&gateway=stripe'), {
			timeout: 2000,
		})
		expect(nav.hrefs.at(-1)).toBe('/payments?status=failed&gateway=stripe')
	})

	it('shows the chosen filter at once and keeps showing it while the navigation is pending', async () => {
		const user = await open()
		const status = screen.getByLabelText('Status') as HTMLSelectElement

		await user.selectOptions(status, 'failed')
		expect(status.value).toBe('failed')

		// Still before the navigation lands: the address the page reads has not changed, the select has not jumped back.
		await act(async () => {
			await new Promise(resolve => setTimeout(resolve, LANDING_MS / 2))
		})
		expect(nav.current.has('status')).toBe(false)
		expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('failed')
	})

	it('keeps both dates when the second is set before the first has landed', async () => {
		await open()

		fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-01' } })
		fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-05' } })

		expect((screen.getByLabelText('From') as HTMLInputElement).value).toBe('2026-12-01')
		await waitFor(() => expect(nav.current.toString()).toBe('from=2026-12-01&to=2026-12-05'), {
			timeout: 2000,
		})
	})

	it('ends on the last choice when a filter is chosen and then cleared before the first has landed', async () => {
		const user = await open()

		await user.selectOptions(screen.getByLabelText('Status'), 'failed')
		await user.selectOptions(screen.getByLabelText('Status'), '')
		await user.selectOptions(screen.getByLabelText('Gateway'), 'razorpay')

		await waitFor(() => expect(nav.current.toString()).toBe('gateway=razorpay'), { timeout: 4000 })
		expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('')
		expect((screen.getByLabelText('Gateway') as HTMLSelectElement).value).toBe('razorpay')
	})
})
