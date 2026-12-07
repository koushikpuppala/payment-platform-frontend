import { ResolveSubmissionForm } from 'components/installationJobs/ResolveSubmissionForm'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/Card'
import { DateTime } from 'components/ui/DateTime'
import { StatusBadge } from 'components/ui/StatusBadge'
import type { SubmissionsPanelProps } from 'types/installationJob'

/**
 * Every completion sent for a job, newest first, with what it reports. A held one (`needs_review`) carries the reason
 * and the decision form for the office. Status is a word and an icon badge, never colour alone.
 */
export const SubmissionsPanel = ({ jobId, submissions }: SubmissionsPanelProps) => {
	if (submissions.length === 0) return null

	return (
		<section aria-labelledby='submissions-heading' className='flex flex-col gap-4'>
			<h2 id='submissions-heading' className='text-lg font-semibold tracking-tight'>
				Completions sent
			</h2>
			{submissions.map(submission => (
				<Card key={submission.id}>
					<CardHeader>
						<CardTitle as='h3'>
							Received <DateTime iso={submission.receivedAt} />
						</CardTitle>
						<StatusBadge kind='submission' status={submission.outcome} />
					</CardHeader>
					<CardContent>
						<div className='flex flex-col gap-3'>
							{submission.conflictReason ? <p>{submission.conflictReason}</p> : null}
							{submission.materials.length > 0 ? (
								<ul className='list-disc pl-4 text-sm'>
									{submission.materials.map(item => (
										<li key={`${item.kind}-${item.sku}-${item.serialNumber ?? ''}`}>
											{item.kind === 'DEVICE'
												? `Device ${item.sku}, serial ${item.serialNumber}`
												: `${item.quantity} x ${item.sku}`}
										</li>
									))}
								</ul>
							) : (
								<p className='text-sm text-muted-foreground'>No devices or materials reported.</p>
							)}
							{submission.notes ? <p className='text-sm'>Notes: {submission.notes}</p> : null}
							{submission.resolutionNote ? (
								<p className='text-sm text-muted-foreground'>
									Decision: {submission.resolutionNote}
								</p>
							) : null}
							{submission.outcome === 'NEEDS_REVIEW' ? (
								<ResolveSubmissionForm jobId={jobId} submissionId={submission.id} />
							) : null}
						</div>
					</CardContent>
				</Card>
			))}
		</section>
	)
}
