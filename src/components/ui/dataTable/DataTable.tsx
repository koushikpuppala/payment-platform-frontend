'use client'

import type { RowData } from '@tanstack/react-table'
import { Button } from 'components/ui/Button'
import { Pagination } from 'components/ui/Pagination'
import type { DataTableProps } from 'types/dataTable'
import { DataGrid } from './DataGrid'
import { FilterControls } from './FilterControls'
import { FilterSheet } from './FilterSheet'
import { PastTheEnd } from './PastTheEnd'
import { RecordCards } from './RecordCards'
import { TableCount } from './TableCount'
import { useListUrlState } from './useListUrlState'

// Loading placeholder rows: enough to show the shape, never a whole page of them.
const MAX_PLACEHOLDERS = 10

/**
 * A list for the staff and admin screens: a table from `md` up, record cards below it, both
 * drawn and switched by CSS so no media query hook is needed. Sorting, filters, dates and the page
 * live in the address bar (the backend's list names), so a list can be shared and the back
 * button works. The address is read through `parseListQuery` and written only when someone acts.
 */
export const DataTable = <TData extends RowData>(props: DataTableProps<TData>) => {
	const state = useListUrlState(props)
	const { table, page, limit } = state
	const { totalCount, label, toolbarActions } = props
	const loading = Boolean(props.loading) || state.isPending
	const totalPages = Math.max(1, Math.ceil(totalCount / limit))
	const pastTheEnd = !loading && totalCount > 0 && page > totalPages
	const records = { table, loading, placeholders: Math.min(limit, MAX_PLACEHOLDERS), label }
	const options = { filters: props.filters, disableDateRange: props.disableDateRange }

	return (
		<div className='flex w-full flex-col gap-3'>
			<div className='flex flex-wrap items-end gap-3'>
				<div className='hidden flex-wrap items-end gap-3 md:contents'>
					<FilterControls state={state} options={options} />
					{state.hasActiveFilters ? (
						<Button variant='ghost' onClick={state.clear}>
							Reset filters
						</Button>
					) : null}
				</div>
				<div className='md:hidden'>
					<FilterSheet state={state} options={options} />
				</div>
				{toolbarActions ? (
					<div className='ml-auto flex items-center gap-2'>{toolbarActions}</div>
				) : null}
			</div>
			{pastTheEnd ? (
				<PastTheEnd totalPages={totalPages} firstPageHref={state.hrefForPage(1)} />
			) : (
				<>
					<div className='hidden md:block'>
						<DataGrid {...records} />
					</div>
					<div className='md:hidden'>
						<RecordCards {...records} />
					</div>
				</>
			)}
			<div className='flex flex-wrap items-center justify-between gap-3'>
				{pastTheEnd ? <span /> : <TableCount page={page} limit={limit} totalCount={totalCount} />}
				<Pagination
					// Past the end, the pager leads back to a page that exists, not to another empty one.
					page={pastTheEnd ? totalPages : page}
					totalPages={totalPages}
					buildHref={state.hrefForPage}
					onNavigate={state.setPage}
				/>
			</div>
		</div>
	)
}
