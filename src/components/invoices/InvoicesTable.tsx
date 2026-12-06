'use client'

import { Amount } from 'components/ui/Amount'
import { StatusBadge } from 'components/ui/StatusBadge'
import { DataTable } from 'components/ui/dataTable'
import { invoicePath } from 'constants/routes'
import Link from 'next/link'
import type { InvoicesTableProps, InvoiceSummary } from 'types/invoice'
import type { ColumnAlignMeta, DataTableColumn, TableFilter } from 'types/dataTable'
import { formatDay } from 'utils/formatDay'

const RIGHT: ColumnAlignMeta = { align: 'right' }

// The cell functions live here, on the client, because a server page cannot pass them across. The ids of the
// sortable columns are the backend's sort names.
const COLUMNS: DataTableColumn<InvoiceSummary>[] = [
	{
		accessorKey: 'number',
		header: 'Invoice',
		cell: ({ row }) => (
			<Link
				href={invoicePath(row.original.id)}
				className='font-mono text-xs font-medium underline-offset-2 hover:underline'>
				{row.original.number}
			</Link>
		),
	},
	{
		accessorKey: 'issuedAt',
		header: 'Issued',
		cell: ({ row }) => (
			<time dateTime={row.original.issuedAt}>{formatDay(row.original.issuedAt)}</time>
		),
	},
	{
		accessorKey: 'dueAt',
		header: 'Due',
		cell: ({ row }) =>
			row.original.dueAt ? (
				<time dateTime={row.original.dueAt}>{formatDay(row.original.dueAt)}</time>
			) : (
				<span className='text-muted-foreground'>No due date</span>
			),
	},
	{
		accessorKey: 'total',
		header: 'Total',
		meta: RIGHT,
		enableSorting: false,
		cell: ({ row }) => <Amount money={row.original.total} className='font-medium' />,
	},
	{
		accessorKey: 'status',
		header: 'Status',
		enableSorting: false,
		cell: ({ row }) => <StatusBadge kind='invoice' status={row.original.status} />,
	},
]

const FILTERS: TableFilter[] = [
	{
		id: 'status',
		label: 'Status',
		options: [
			{ label: 'All statuses', value: '' },
			{ label: 'Open', value: 'OPEN' },
			{ label: 'Paid', value: 'PAID' },
			{ label: 'Void', value: 'VOID' },
			{ label: 'Credited', value: 'CREDITED' },
		],
	},
]

export const InvoicesTable = ({ rows, totalCount }: InvoicesTableProps) => (
	<DataTable
		label='Invoices'
		columns={COLUMNS}
		data={rows}
		totalCount={totalCount}
		filters={FILTERS}
		disableDateRange
	/>
)
