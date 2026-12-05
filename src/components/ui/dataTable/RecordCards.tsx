import { flexRender, type RowData } from '@tanstack/react-table'
import { EmptyState } from 'components/ui/EmptyState'
import { Skeleton } from 'components/ui/Skeleton'
import type { RecordCardsProps } from 'types/dataTable'
import { columnLabel } from 'utils/columnLabel'
import { placeholderKeys } from 'utils/placeholderKeys'
import { EMPTY_MESSAGE } from './DataGrid'

const CARD = 'rounded-lg border border-border bg-card p-4 text-card-foreground'

/** The phone version of the table: one card for each record, with its row actions underneath. */
export const RecordCards = <TData extends RowData>({
	table,
	loading,
	placeholders,
	label,
}: RecordCardsProps<TData>) => {
	const rows = table.getRowModel().rows

	if (loading) {
		return (
			<div aria-busy='true' className='flex flex-col gap-2'>
				{placeholderKeys(Math.min(placeholders, 5)).map(key => (
					<div key={key} className={CARD}>
						<Skeleton className='h-20 w-full' />
					</div>
				))}
			</div>
		)
	}

	if (rows.length === 0) {
		return (
			<div className={CARD}>
				<EmptyState title='No results' description={EMPTY_MESSAGE} />
			</div>
		)
	}

	return (
		<ul aria-label={label ? `${label} records` : 'Records'} className='flex flex-col gap-2'>
			{rows.map(row => {
				const cells = row.getAllCells()
				const actions = cells.find(cell => cell.column.id === 'actions')

				return (
					<li key={row.id} className={CARD}>
						<dl className='flex flex-col gap-2'>
							{cells
								.filter(cell => cell !== actions)
								.map(cell => (
									<div key={cell.id} className='flex items-start justify-between gap-4 text-sm'>
										<dt className='shrink-0 text-muted-foreground'>{columnLabel(cell.column)}</dt>
										<dd className='min-w-0 text-right break-words'>
											{flexRender(cell.column.columnDef.cell, cell.getContext())}
										</dd>
									</div>
								))}
						</dl>
						{actions ? (
							<div className='mt-3 flex justify-end border-t border-border pt-3'>
								{flexRender(actions.column.columnDef.cell, actions.getContext())}
							</div>
						) : null}
					</li>
				)
			})}
		</ul>
	)
}
