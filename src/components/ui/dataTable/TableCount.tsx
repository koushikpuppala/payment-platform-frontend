import type { TableCountProps } from 'types/dataTable'

/** "Showing 11–20 of 240 entries", or "Showing 0 of 0 entries" when there is nothing to count. */
export const TableCount = ({ page, limit, totalCount }: TableCountProps) => {
	const first = totalCount === 0 ? 0 : (page - 1) * limit + 1
	const last = Math.min(page * limit, totalCount)

	return (
		<p className='text-sm text-muted-foreground'>
			Showing{' '}
			<span className='font-medium text-foreground'>{first === 0 ? '0' : `${first}–${last}`}</span>{' '}
			of <span className='font-medium text-foreground'>{totalCount}</span> entries
		</p>
	)
}
