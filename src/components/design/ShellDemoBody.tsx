import { INVOICE_ROWS, PAYMENT_ROWS } from 'components/design/fixtures'
import { Amount } from 'components/ui/Amount'
import { Button } from 'components/ui/Button'
import { DateTime } from 'components/ui/DateTime'
import { PageHeader } from 'components/ui/PageHeader'
import { StatusBadge } from 'components/ui/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import type { ShellDemoBodyProps } from 'types/components'

const COPY = {
	customer: {
		title: 'Your invoices',
		description: 'Pay an invoice in a few taps, or see what you have already paid.',
		paragraph:
			'Open an invoice to pay with a card, UPI or net banking. You get a receipt by email.',
		rows: INVOICE_ROWS,
		dateLabel: 'Due or paid',
	},
	staff: {
		title: 'Find a payment',
		description: 'Search every payment by reference, customer or status.',
		paragraph: 'Staff can look up a payment and see its attempts. Refunds are for admins.',
		rows: PAYMENT_ROWS,
		dateLabel: 'Created',
	},
	admin: {
		title: 'Overview',
		description: 'The latest payments across Stripe, Razorpay and Cashfree.',
		paragraph: 'Admins can refund a payment, retry a failed one and open the audit log.',
		rows: PAYMENT_ROWS,
		dateLabel: 'Created',
	},
} as const

/** What the gallery puts inside a shell: a page header, a short paragraph and a table with status and money. */
export const ShellDemoBody = ({ shell }: ShellDemoBodyProps) => {
	const copy = COPY[shell]

	return (
		<>
			<PageHeader
				title={copy.title}
				description={copy.description}
				actions={shell === 'customer' ? undefined : <Button variant='secondary'>Export</Button>}
			/>
			<p className='max-w-prose text-muted-foreground'>{copy.paragraph}</p>
			<Table aria-label={copy.title}>
				<TableHeader>
					<TableRow>
						<TableHead>Reference</TableHead>
						<TableHead className='hidden md:table-cell'>
							{shell === 'customer' ? 'For' : 'Customer'}
						</TableHead>
						<TableHead>Status</TableHead>
						<TableHead className='text-right'>Amount</TableHead>
						<TableHead className='hidden md:table-cell'>{copy.dateLabel}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{copy.rows.map(row => (
						<TableRow key={row.reference}>
							<TableCell className='font-mono text-xs whitespace-nowrap'>{row.reference}</TableCell>
							<TableCell className='hidden md:table-cell'>{row.party}</TableCell>
							<TableCell>
								<StatusBadge kind={row.kind} status={row.status} />
							</TableCell>
							<TableCell className='text-right font-medium'>
								<Amount money={row.money} />
							</TableCell>
							<TableCell className='hidden whitespace-nowrap text-muted-foreground md:table-cell'>
								<DateTime iso={row.iso} />
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</>
	)
}
