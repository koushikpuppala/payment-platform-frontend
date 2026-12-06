import { Amount } from 'components/ui/Amount'
import { Badge } from 'components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/Card'
import { PageHeader } from 'components/ui/PageHeader'
import { StatusBadge } from 'components/ui/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import { ROUTES } from 'constants/routes'
import type { PaymentReviewViewProps, ReviewFieldProps } from 'types/staffPayment'
import { failureText } from 'utils/failureText'
import { formatDay } from 'utils/formatDay'

const Field = ({ label, children }: ReviewFieldProps) => (
	<div className='flex flex-col gap-1'>
		<dt className='text-sm text-muted-foreground'>{label}</dt>
		<dd>{children}</dd>
	</div>
)

/**
 * One payment for review: the money, the invoice, every attempt with its failure in words, and the provider events
 * with the odd ones flagged first. Read only. A flag is a word and an icon badge, never colour alone.
 */
export const PaymentReviewView = ({ review, actions, area }: PaymentReviewViewProps) => (
	<>
		<PageHeader
			title={`Payment for ${review.invoice.number}`}
			breadcrumbs={[
				{ label: 'Payments', href: area === 'admin' ? ROUTES.adminPayments : ROUTES.staffPayments },
				{ label: review.invoice.number },
			]}
			actions={<StatusBadge kind='payment' status={review.status} />}
		/>
		<div className='flex flex-col gap-6'>
			{actions}
			<Card>
				<CardHeader>
					<CardTitle as='h2'>Summary</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						<Field label='Customer'>{review.customerName}</Field>
						<Field label='Branch'>{review.branchCode}</Field>
						<Field label='Created'>
							<time dateTime={review.createdAt}>{formatDay(review.createdAt)}</time>
						</Field>
						<Field label='Amount'>
							<Amount money={review.amount} />
						</Field>
						<Field label='Collected'>
							<Amount money={review.collected} />
						</Field>
						<Field label='Excess'>
							<Amount money={review.excess} />
						</Field>
						<Field label='Refunded'>
							<Amount money={review.refunded} />
						</Field>
						<Field label='Invoice status'>
							<StatusBadge kind='invoice' status={review.invoice.status} />
						</Field>
						<Field label='Still owed on the invoice'>
							<Amount money={review.invoice.outstanding} />
						</Field>
					</dl>
				</CardContent>
			</Card>
			<Table aria-label='Attempts'>
				<TableHeader>
					<TableRow>
						<TableHead>Attempt</TableHead>
						<TableHead>Gateway</TableHead>
						<TableHead>Status</TableHead>
						<TableHead>Provider reference</TableHead>
						<TableHead>Failure</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{review.attempts.map(attempt => (
						<TableRow key={attempt.attemptNumber}>
							<TableCell>{attempt.attemptNumber}</TableCell>
							<TableCell>{attempt.gateway}</TableCell>
							<TableCell>
								<StatusBadge kind='attempt' status={attempt.status} />
							</TableCell>
							<TableCell className='font-mono text-xs'>
								{attempt.providerReference ?? 'None yet'}
							</TableCell>
							<TableCell>
								{attempt.failureCode ? failureText(attempt.failureCode) : 'None'}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<Table aria-label='Provider events'>
				<TableHeader>
					<TableRow>
						<TableHead>Event</TableHead>
						<TableHead>Outcome</TableHead>
						<TableHead>Note</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{review.events.length === 0 ? (
						<TableRow>
							<TableCell colSpan={3}>No provider events yet.</TableCell>
						</TableRow>
					) : (
						review.events.map(event => (
							<TableRow key={`${event.eventType}-${event.receivedAt}`}>
								<TableCell className='font-mono text-xs'>{event.eventType}</TableCell>
								<TableCell>
									{event.flagged ? <Badge tone='danger'>Needs attention</Badge> : null}{' '}
									{event.outcome ?? 'Not processed'}
								</TableCell>
								<TableCell>
									{event.processingError ? failureText(event.processingError) : 'None'}
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>
		</div>
	</>
)
