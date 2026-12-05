'use client'

import { Amount } from 'components/ui/Amount'
import { Button } from 'components/ui/Button'
import { DateTime } from 'components/ui/DateTime'
import { StatusBadge } from 'components/ui/StatusBadge'
import { DataTable } from 'components/ui/dataTable'
import type { PaymentsDemoTableProps } from 'types/components'
import type { ColumnAlignMeta, DataTableColumn, TableFilter } from 'types/dataTable'
import type { DemoPayment } from 'types/design'

const RIGHT: ColumnAlignMeta = { align: 'right' }

// The cell functions live here, on the client, because a server page cannot pass them across.
// Only the columns in the backend sort allowlist may sort, so the others say so.
const COLUMNS: DataTableColumn<DemoPayment>[] = [
	{
		accessorKey: 'reference',
		header: 'Reference',
		cell: ({ row }) => <span className='font-mono text-xs'>{row.original.reference}</span>,
	},
	{ accessorKey: 'customer', header: 'Customer' },
	{
		accessorKey: 'status',
		header: 'Status',
		enableSorting: false,
		cell: ({ row }) => <StatusBadge kind='payment' status={row.original.status} />,
	},
	{
		accessorKey: 'amount',
		header: 'Amount',
		meta: RIGHT,
		cell: ({ row }) => <Amount money={row.original.amount} className='font-medium' />,
	},
	{
		accessorKey: 'createdAt',
		header: 'Created',
		cell: ({ row }) => <DateTime iso={row.original.createdAt} />,
	},
	{
		id: 'actions',
		header: 'Actions',
		cell: () => (
			<Button variant='ghost' size='sm'>
				Open
			</Button>
		),
	},
]

const FILTERS: TableFilter[] = [
	{
		id: 'status',
		label: 'Status',
		options: [
			{ label: 'All statuses', value: '' },
			{ label: 'Paid', value: 'paid' },
			{ label: 'Pending', value: 'pending' },
			{ label: 'Failed', value: 'failed' },
			{ label: 'Cancelled', value: 'cancelled' },
		],
	},
]

export const PaymentsDemoTable = ({ rows, totalCount }: PaymentsDemoTableProps) => (
	<DataTable
		label='Payments'
		columns={COLUMNS}
		data={rows}
		totalCount={totalCount}
		filters={FILTERS}
		toolbarActions={<Button variant='secondary'>Export</Button>}
	/>
)
