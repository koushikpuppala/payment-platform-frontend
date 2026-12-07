import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
import { DateTime } from 'components/ui/DateTime'
import { EmptyState } from 'components/ui/EmptyState'
import { Pagination } from 'components/ui/Pagination'
import { StatusBadge } from 'components/ui/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import { listJobs } from 'actions/jobs/listJobs'
import { ROUTES, staffJobPath } from 'constants/routes'
import Link from 'next/link'
import type { JobListFilters, JobQuery, JobStatus, JobsListProps } from 'types/installationJob'
import { shortId } from 'utils/shortId'
import { parseListQuery } from 'validations/listQuery'

const STATUSES: readonly JobStatus[] = ['PENDING', 'ASSIGNED', 'COMPLETED', 'CANCELLED']
const FILTER_LINK = 'rounded-md px-3 py-1 text-sm font-medium underline-offset-2 hover:underline'

const isStatus = (value: unknown): value is JobStatus => STATUSES.includes(value as JobStatus)

/** The address of a filter link: only the filters that are set, always from page 1. */
const hrefFor = (filters: JobListFilters, page = 1): string => {
	const params = new URLSearchParams()

	if (filters.status) params.set('status', filters.status)

	if (filters.needsReview) params.set('needsReview', 'true')

	if (page > 1) params.set('page', String(page))

	const text = params.toString()

	return text ? `${ROUTES.staffJobs}?${text}` : ROUTES.staffJobs
}

/**
 * The installation jobs of the caller's branches. The address bar becomes the backend query through `parseListQuery`
 * (only a known status and `needsReview` get through), the backend applies the branches, and the page draws plain links
 * so a filtered list can be shared.
 */
export const JobsList = async ({ searchParams }: JobsListProps) => {
	const parsed = parseListQuery(await searchParams, {
		sortAllowlist: [],
		filterIds: ['status', 'needsReview'],
	})
	const status = isStatus(parsed.status) ? parsed.status : undefined
	const needsReview = parsed.needsReview === 'true'
	const query: JobQuery = {
		page: parsed.page,
		limit: parsed.limit,
		...(status ? { status } : {}),
		...(needsReview ? { needsReview: true } : {}),
	}
	const outcome = await listJobs(query)

	if (!outcome.ok) return <PaymentUnavailable />

	const total = outcome.pagination?.total ?? outcome.result.length
	const filtered = Boolean(status) || needsReview

	return (
		<div className='flex flex-col gap-4'>
			<nav aria-label='Job filters' className='flex flex-wrap gap-1'>
				<Link
					href={hrefFor({})}
					className={FILTER_LINK}
					aria-current={filtered ? undefined : 'page'}>
					All
				</Link>
				{STATUSES.map(item => (
					<Link
						key={item}
						href={hrefFor({ status: item })}
						className={FILTER_LINK}
						aria-current={status === item ? 'page' : undefined}>
						{item.charAt(0) + item.slice(1).toLowerCase()}
					</Link>
				))}
				<Link
					href={hrefFor({ needsReview: true })}
					className={FILTER_LINK}
					aria-current={needsReview ? 'page' : undefined}>
					Needs review
				</Link>
			</nav>
			{total === 0 ? (
				<EmptyState
					title={filtered ? 'No jobs match this filter' : 'No installation jobs in your branches'}
					description={
						filtered
							? 'Try another filter.'
							: 'Jobs for the branches you work in will show up here.'
					}
				/>
			) : (
				<>
					<Table aria-label='Installation jobs'>
						<TableHeader>
							<TableRow>
								<TableHead>Job</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Scheduled</TableHead>
								<TableHead>Engineer</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{outcome.result.map(job => (
								<TableRow key={job.id}>
									<TableCell>
										<Link
											href={staffJobPath(job.id)}
											className='font-mono text-xs font-medium underline-offset-2 hover:underline'>
											{shortId(job.id)}
										</Link>
									</TableCell>
									<TableCell>
										<StatusBadge kind='job' status={job.status} />
									</TableCell>
									<TableCell>
										{job.scheduledFor ? <DateTime iso={job.scheduledFor} /> : 'Not scheduled'}
									</TableCell>
									<TableCell className='font-mono text-xs'>
										{job.engineerId ? shortId(job.engineerId) : 'Not assigned'}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
					<Pagination
						page={parsed.page}
						totalPages={outcome.pagination?.totalPages ?? 1}
						buildHref={page => hrefFor({ status, needsReview }, page)}
						label='Job pages'
					/>
				</>
			)}
		</div>
	)
}
