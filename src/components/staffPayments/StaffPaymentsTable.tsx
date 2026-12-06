'use client'

import { Amount } from 'components/ui/Amount'
import { StatusBadge } from 'components/ui/StatusBadge'
import { DataTable } from 'components/ui/dataTable'
import { adminPaymentPath, staffPaymentPath } from 'constants/routes'
import Link from 'next/link'
import type { ColumnAlignMeta, DataTableColumn } from 'types/dataTable'
import type { PaymentArea, PaymentRow, StaffPaymentsTableProps } from 'types/staffPayment'
import { failureText } from 'utils/failureText'
import { formatDay } from 'utils/formatDay'

const RIGHT: ColumnAlignMeta = { align: 'right' }

// The ids of the sortable columns are the backend's sort names.
const columnsFor = (area: PaymentArea): DataTableColumn<PaymentRow>[] => [
	{
		accessorKey: 'createdAt',
		header: 'Created',
		cell: ({ row }) => (
			<Link
				href={(area === 'admin' ? adminPaymentPath : staffPaymentPath)(row.original.id)}
				className='font-medium underline-offset-2 hover:underline'>
				<time dateTime={row.original.createdAt}>{formatDay(row.original.createdAt)}</time>
			</Link>
		),
	},
	{ accessorKey: 'customerName', header: 'Customer', enableSorting: false },
	{
		accessorKey: 'invoiceNumber',
		header: 'Invoice',
		enableSorting: false,
		cell: ({ row }) => <span className='font-mono text-xs'>{row.original.invoiceNumber}</span>,
	},
	{ accessorKey: 'branchCode', header: 'Branch', enableSorting: false },
	{
		accessorKey: 'amount',
		header: 'Amount',
		meta: RIGHT,
		enableSorting: false,
		cell: ({ row }) => <Amount money={row.original.amount} className='font-medium' />,
	},
	{
		accessorKey: 'excess',
		header: 'Excess',
		meta: RIGHT,
		enableSorting: false,
		cell: ({ row }) =>
			row.original.excess.amount > 0 ? (
				<Amount money={row.original.excess} className='font-medium' />
			) : (
				<span className='text-muted-foreground'>None</span>
			),
	},
	{
		accessorKey: 'status',
		header: 'Status',
		cell: ({ row }) => <StatusBadge kind='payment' status={row.original.status} />,
	},
	{
		accessorKey: 'latestFailureCode',
		header: 'Latest failure',
		enableSorting: false,
		cell: ({ row }) =>
			row.original.latestFailureCode ? (
				failureText(row.original.latestFailureCode)
			) : (
				<span className='text-muted-foreground'>None</span>
			),
	},
]

export const StaffPaymentsTable = ({ rows, totalCount, area }: StaffPaymentsTableProps) => (
	<DataTable
		label='Payments'
		columns={columnsFor(area)}
		data={rows}
		totalCount={totalCount}
		disableDateRange
	/>
)
