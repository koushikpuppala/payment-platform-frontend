import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/Card'
import { DateTime } from 'components/ui/DateTime'
import { PageHeader } from 'components/ui/PageHeader'
import { StatusBadge } from 'components/ui/StatusBadge'
import { ROUTES } from 'constants/routes'
import type { JobDetailViewProps, JobFieldProps } from 'types/installationJob'
import { shortId } from 'utils/shortId'

const Field = ({ label, children }: JobFieldProps) => (
	<div className='flex flex-col gap-1'>
		<dt className='text-sm text-muted-foreground'>{label}</dt>
		<dd>{children}</dd>
	</div>
)

/** One installation job: its status, who has it, when, and the notes. The forms come in as children. */
export const JobDetailView = ({ job, children }: JobDetailViewProps) => (
	<>
		<PageHeader
			title={`Installation job ${shortId(job.id)}`}
			breadcrumbs={[{ label: 'Jobs', href: ROUTES.staffJobs }, { label: shortId(job.id) }]}
			actions={<StatusBadge kind='job' status={job.status} />}
		/>
		<div className='flex flex-col gap-6'>
			<Card>
				<CardHeader>
					<CardTitle as='h2'>Summary</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						<Field label='Scheduled'>
							{job.scheduledFor ? <DateTime iso={job.scheduledFor} /> : 'Not scheduled yet'}
						</Field>
						<Field label='Engineer'>
							{job.engineerId ? shortId(job.engineerId) : 'Not assigned'}
						</Field>
						<Field label='Version'>{job.version}</Field>
						<Field label='Notes'>{job.notes ?? 'None'}</Field>
						{job.completedAt ? (
							<Field label='Completed'>
								<DateTime iso={job.completedAt} />
							</Field>
						) : null}
						{job.cancelledAt ? (
							<Field label='Cancelled'>
								<DateTime iso={job.cancelledAt} /> ({job.cancelReason})
							</Field>
						) : null}
					</dl>
				</CardContent>
			</Card>
			{children}
		</div>
	</>
)
