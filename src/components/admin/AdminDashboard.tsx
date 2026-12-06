import { Badge } from 'components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/Card'
import { PageHeader } from 'components/ui/PageHeader'
import { StatusBadge } from 'components/ui/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import { adminPaymentPath, ROUTES } from 'constants/routes'
import Link from 'next/link'
import type { AdminOverviewViewProps } from 'types/admin'
import { failureText } from 'utils/failureText'
import { formatDay } from 'utils/formatDay'

/**
 * The admin dashboard (spec 0008 G-AC-2): payments by status for the last days, the health of each gateway, the most
 * recent failed attempts with the failure in words, and how many background jobs gave up. Status is a word and an icon,
 * never colour alone.
 */
export const AdminDashboard = ({ overview }: AdminOverviewViewProps) => (
	<>
		<PageHeader
			title='Admin'
			description={`Payments and gateways over the last ${overview.windowDays} days.`}
		/>
		<div className='flex flex-col gap-6'>
			<Card>
				<CardHeader>
					<CardTitle as='h2'>Payments by status</CardTitle>
				</CardHeader>
				<CardContent>
					<ul className='flex flex-wrap gap-4'>
						{overview.payments.map(row => (
							<li key={row.status} className='flex items-center gap-2'>
								<StatusBadge kind='payment' status={row.status} />
								<span className='text-lg font-semibold tabular-nums'>{row.count}</span>
							</li>
						))}
					</ul>
				</CardContent>
			</Card>
			<Card>
				<CardHeader>
					<CardTitle as='h2'>Gateways</CardTitle>
				</CardHeader>
				<CardContent>
					<ul className='grid grid-cols-1 gap-4 md:grid-cols-3'>
						{overview.gateways.map(gateway => (
							<li
								key={gateway.gateway}
								className='flex flex-col gap-1 rounded-md border border-border p-3'>
								<span className='font-medium'>{gateway.gateway}</span>
								<StatusBadge kind='gateway' status={gateway.health.status} />
								<span className='text-sm text-muted-foreground'>
									{gateway.enabled ? `On, weight ${gateway.weight}` : 'Off'}
									{gateway.available ? '' : ', no keys on this server'}
								</span>
								{gateway.health.lastErrorCode ? (
									<span className='text-sm'>
										Last error: {failureText(gateway.health.lastErrorCode)} (
										{gateway.health.consecutiveFailures} in a row)
									</span>
								) : null}
							</li>
						))}
					</ul>
					<p className='mt-3 text-sm'>
						<Link
							href={ROUTES.adminGateways}
							className='font-medium text-primary-ink underline underline-offset-2'>
							Change gateways
						</Link>
					</p>
				</CardContent>
			</Card>
			<Table aria-label='Recent failed attempts'>
				<TableHeader>
					<TableRow>
						<TableHead>When</TableHead>
						<TableHead>Invoice</TableHead>
						<TableHead>Gateway</TableHead>
						<TableHead>Failure</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{overview.recentFailures.length === 0 ? (
						<TableRow>
							<TableCell colSpan={4}>No failed attempts.</TableCell>
						</TableRow>
					) : (
						overview.recentFailures.map(failure => (
							<TableRow key={`${failure.paymentId}-${failure.at}`}>
								<TableCell>
									<time dateTime={failure.at}>{formatDay(failure.at)}</time>
								</TableCell>
								<TableCell>
									<Link
										href={adminPaymentPath(failure.paymentId)}
										className='font-mono text-xs underline underline-offset-2'>
										{failure.invoiceNumber}
									</Link>
								</TableCell>
								<TableCell>{failure.gateway}</TableCell>
								<TableCell>
									{failure.failureCode ? failureText(failure.failureCode) : 'None'}
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>
			{overview.deadJobs > 0 ? (
				<Badge tone='warning'>
					{overview.deadJobs} background job{overview.deadJobs === 1 ? '' : 's'} gave up and need a
					requeue
				</Badge>
			) : null}
		</div>
	</>
)
