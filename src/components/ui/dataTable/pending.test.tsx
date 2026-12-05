// covers: AC-10
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { DataTableColumn } from 'types/dataTable'
import { DataTable } from './DataTable'

vi.mock('next/navigation', () => ({
	useRouter: () => ({ replace: vi.fn() }),
	usePathname: () => '/payments',
	useSearchParams: () => new URLSearchParams(),
}))

// The address change of a real navigation stays pending until the new rows arrive. Here it is pending from the start.
vi.mock('react', async importOriginal => ({
	...(await importOriginal<typeof import('react')>()),
	useTransition: () => [true, (callback: () => void) => callback()],
}))

type Row = { reference: string }
const columns: DataTableColumn<Row>[] = [{ accessorKey: 'reference', header: 'Reference' }]

beforeEach(() => {
	stubMatchMedia()
})

it('is loading while an address change started by the table is pending, though the page is not loading', () => {
	render(<DataTable columns={columns} data={[{ reference: 'pay_1' }]} totalCount={1} />)

	expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true')
	expect(screen.queryByText('pay_1')).toBeNull()
})
