import { PayInvoiceForm } from 'components/payments/PayInvoiceForm'
import { PaymentStatusPoller } from 'components/payments/PaymentStatusPoller'
import { Alert } from 'components/ui/Alert'
import { Amount } from 'components/ui/Amount'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/Card'
import { PageHeader } from 'components/ui/PageHeader'
import { StatusBadge } from 'components/ui/StatusBadge'
import { invoicePath, paymentPath, ROUTES } from 'constants/routes'
import Link from 'next/link'
import type { PaymentStatusViewProps } from 'types/payment'

/**
 * The confirmed state of one payment (spec 0006 child 0003, AC-10). The status is the backend's, read when the page
 * rendered: nothing in the address bar can change it. Paid, failed and pending each say one clear thing, and a
 * pending payment adds the polling component and a plain refresh link that works without JavaScript.
 */
export const PaymentStatusView = ({ payment, idempotencyKey }: PaymentStatusViewProps) => (
	<>
		<PageHeader
			title='Payment'
			breadcrumbs={[
				{ label: 'Invoices', href: ROUTES.invoices },
				{ label: payment.invoice.number, href: invoicePath(payment.invoice.id) },
				{ label: 'Payment' },
			]}
			actions={<StatusBadge kind='payment' status={payment.status} />}
		/>
		<div className='flex flex-col gap-6'>
			{payment.status === 'PAID' ? (
				<Alert tone='success' title='Payment received'>
					Thank you. Invoice {payment.invoice.number} is{' '}
					{payment.invoice.status === 'PAID' ? 'paid' : 'updated'}.
				</Alert>
			) : null}
			{payment.status === 'FAILED' ? (
				<Alert tone='danger' title='The payment did not go through'>
					<span>You have not been charged for this attempt.</span>
					{payment.invoice.status === 'OPEN' ? (
						<PayInvoiceForm
							invoiceId={payment.invoice.id}
							idempotencyKey={idempotencyKey}
							label='Try again'
						/>
					) : (
						<Link
							href={invoicePath(payment.invoice.id)}
							className='font-medium underline underline-offset-2'>
							Back to the invoice
						</Link>
					)}
				</Alert>
			) : null}
			{payment.status === 'CANCELLED' ? (
				<Alert tone='info' title='This payment was cancelled'>
					<Link
						href={invoicePath(payment.invoice.id)}
						className='font-medium underline underline-offset-2'>
						Back to the invoice
					</Link>
				</Alert>
			) : null}
			{payment.status === 'PENDING' ? (
				<>
					<Alert tone='info' title='Waiting for confirmation'>
						We are waiting for the payment provider to confirm your payment. This page updates by
						itself.
					</Alert>
					<PaymentStatusPoller href={paymentPath(payment.paymentId)} />
				</>
			) : null}
			<Card>
				<CardHeader>
					<CardTitle as='h2'>Details</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
						<div className='flex flex-col gap-1'>
							<dt className='text-sm text-muted-foreground'>Invoice</dt>
							<dd>{payment.invoice.number}</dd>
						</div>
						<div className='flex flex-col gap-1'>
							<dt className='text-sm text-muted-foreground'>Amount</dt>
							<dd>
								<Amount money={payment.amount} />
							</dd>
						</div>
						<div className='flex flex-col gap-1'>
							<dt className='text-sm text-muted-foreground'>Still owed on the invoice</dt>
							<dd>
								<Amount money={payment.invoice.outstanding} />
							</dd>
						</div>
					</dl>
				</CardContent>
			</Card>
		</div>
	</>
)
