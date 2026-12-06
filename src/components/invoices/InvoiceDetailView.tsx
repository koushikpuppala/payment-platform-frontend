import { PayInvoiceForm } from 'components/payments/PayInvoiceForm'
import { Amount } from 'components/ui/Amount'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/Card'
import { PageHeader } from 'components/ui/PageHeader'
import { StatusBadge } from 'components/ui/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import { ROUTES } from 'constants/routes'
import type { InvoiceDetailViewProps, InvoiceFieldProps } from 'types/invoice'
import { formatDay } from 'utils/formatDay'

/**
 * One invoice: what it is for, the amounts, and its items. An open invoice with something outstanding also
 * shows the Pay button (spec 0006 child 0002, AC-8).
 */
export const InvoiceDetailView = ({ invoice, idempotencyKey }: InvoiceDetailViewProps) => (
	<>
		<PageHeader
			title={`Invoice ${invoice.number}`}
			breadcrumbs={[{ label: 'Invoices', href: ROUTES.invoices }, { label: invoice.number }]}
			actions={<StatusBadge kind='invoice' status={invoice.status} />}
		/>
		<div className='flex flex-col gap-6'>
			<Card>
				<CardHeader>
					<CardTitle as='h2'>Summary</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						<Field label='Issued'>
							<time dateTime={invoice.issuedAt}>{formatDay(invoice.issuedAt)}</time>
						</Field>
						<Field label='Due'>
							{invoice.dueAt ? (
								<time dateTime={invoice.dueAt}>{formatDay(invoice.dueAt)}</time>
							) : (
								'No due date'
							)}
						</Field>
						<Field label='Service'>
							{invoice.serviceReference
								? `${invoice.serviceReference.label} (${invoice.serviceReference.code})`
								: 'None'}
						</Field>
						<Field label='Total'>
							<Amount money={invoice.total} />
						</Field>
						<Field label='Paid so far'>
							<Amount money={invoice.allocated} />
						</Field>
						<Field label='Credited'>
							<Amount money={invoice.credited} />
						</Field>
						<Field label='Outstanding'>
							<Amount money={invoice.outstanding} className='font-semibold' />
						</Field>
					</dl>
				</CardContent>
				{invoice.status === 'OPEN' && invoice.outstanding.amount > 0 ? (
					<CardContent>
						<PayInvoiceForm invoiceId={invoice.id} idempotencyKey={idempotencyKey} />
					</CardContent>
				) : null}
			</Card>
			<Table aria-label='Invoice items'>
				<TableHeader>
					<TableRow>
						<TableHead>Item</TableHead>
						<TableHead className='text-right'>Quantity</TableHead>
						<TableHead className='text-right'>Unit price</TableHead>
						<TableHead className='text-right'>Amount</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{invoice.items.map(item => (
						<TableRow key={item.id}>
							<TableCell>{item.description}</TableCell>
							<TableCell className='text-right tabular-nums'>{item.quantity}</TableCell>
							<TableCell className='text-right'>
								<Amount money={item.unitAmount} />
							</TableCell>
							<TableCell className='text-right'>
								<Amount money={item.amount} />
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	</>
)

const Field = ({ label, children }: InvoiceFieldProps) => (
	<div className='flex flex-col gap-1'>
		<dt className='text-sm text-muted-foreground'>{label}</dt>
		<dd className='text-base'>{children}</dd>
	</div>
)
