import { flexRender, type RowData } from '@tanstack/react-table'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { EmptyState } from 'components/ui/EmptyState'
import { Skeleton } from 'components/ui/Skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import { FOCUS_RING } from 'constants/styles'
import type { ColumnAlignMeta, DataGridProps } from 'types/dataTable'
import { classNames } from 'utils/classNames'
import { columnLabel } from 'utils/columnLabel'
import { placeholderKeys } from 'utils/placeholderKeys'

export const EMPTY_MESSAGE = 'No data found for the selected filters.'

const alignOf = (meta: unknown) => (meta as ColumnAlignMeta | undefined)?.align

const headAlign = (meta: unknown) => {
	const align = alignOf(meta)

	if (align === 'right') return 'justify-end text-right'
	return align === 'center' ? 'justify-center text-center' : 'justify-start'
}

const cellAlign = (meta: unknown) => {
	const align = alignOf(meta)

	if (align === 'right') return 'text-right'
	return align === 'center' ? 'text-center' : ''
}

const SORT = {
	asc: { Icon: ChevronUp, order: 'ascending' },
	desc: { Icon: ChevronDown, order: 'descending' },
} as const

/** The desktop table. A column sorts only when it is allowed to, and an arrow shows only on the column that is sorted. */
export const DataGrid = <TData extends RowData>({
	table,
	loading,
	placeholders,
	label,
}: DataGridProps<TData>) => {
	const columns = table.getAllColumns()
	const rows = table.getRowModel().rows

	return (
		<Table aria-label={label} aria-busy={loading}>
			<TableHeader>
				{table.getHeaderGroups().map(group => (
					<TableRow key={group.id} className='h-10'>
						{group.headers.map(header => {
							const sortable = header.column.getCanSort()
							const sorted = header.column.getIsSorted()
							const sort = sorted ? SORT[sorted] : undefined
							const name = columnLabel(header.column)
							const content = header.isPlaceholder
								? null
								: flexRender(header.column.columnDef.header, header.getContext())

							return (
								<TableHead
									key={header.id}
									aria-sort={sortable ? (sort?.order ?? 'none') : undefined}>
									{sortable ? (
										<button
											type='button'
											aria-label={`Sort by ${name}`}
											onClick={header.column.getToggleSortingHandler()}
											className={classNames(
												'flex w-full cursor-pointer items-center gap-1 rounded-md py-1 hover:text-foreground',
												headAlign(header.column.columnDef.meta),
												FOCUS_RING,
											)}>
											{content}
											{sort ? (
												<sort.Icon aria-hidden='true' className='size-4 text-primary-ink' />
											) : null}
										</button>
									) : (
										<div
											className={classNames(
												'flex items-center',
												headAlign(header.column.columnDef.meta),
											)}>
											{content}
										</div>
									)}
								</TableHead>
							)
						})}
					</TableRow>
				))}
			</TableHeader>
			<TableBody>
				{loading
					? placeholderKeys(placeholders).map(key => (
							<TableRow key={key}>
								{columns.map(column => (
									<TableCell key={column.id}>
										<Skeleton className='h-4 w-full' />
									</TableCell>
								))}
							</TableRow>
						))
					: rows.map(row => (
							<TableRow key={row.id}>
								{row.getAllCells().map(cell => (
									<TableCell key={cell.id} className={cellAlign(cell.column.columnDef.meta)}>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</TableCell>
								))}
							</TableRow>
						))}
				{!loading && rows.length === 0 ? (
					<TableRow className='h-auto'>
						<TableCell colSpan={Math.max(columns.length, 1)}>
							<EmptyState title='No results' description={EMPTY_MESSAGE} />
						</TableCell>
					</TableRow>
				) : null}
			</TableBody>
		</Table>
	)
}
