import { requireUser } from 'actions/auth/requireUser'
import { getJob } from 'actions/jobs/getJob'
import { listJobSubmissions } from 'actions/jobs/listJobSubmissions'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { CompleteJobForm } from 'components/installationJobs/CompleteJobForm'
import { JobDetailView } from 'components/installationJobs/JobDetailView'
import { SubmissionsPanel } from 'components/installationJobs/SubmissionsPanel'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
import { notFound } from 'next/navigation'

const StaffJobPage = async ({ params }: PageProps<'/staff/jobs/[id]'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). `params` is awaited only after it.
	const user = await requireUser({ roles: ['staff'] })

	if (!user) return <SessionUnavailable />

	const { id } = await params
	const [outcome, submissions] = await Promise.all([getJob(id), listJobSubmissions(id)])

	// An out of branch job, a missing one and a malformed id all end here, with no data.
	if (!outcome.ok && outcome.code === 'NOT_FOUND') notFound()

	if (!outcome.ok) return <PaymentUnavailable />

	const job = outcome.result
	// Only the engineer the job is assigned to can complete it, and only while it is open.
	const canComplete = job.status === 'ASSIGNED' && job.engineerId === user.id

	return (
		<JobDetailView job={job}>
			{canComplete ? <CompleteJobForm job={job} /> : null}
			{submissions.ok ? <SubmissionsPanel jobId={job.id} submissions={submissions.result} /> : null}
		</JobDetailView>
	)
}

export default StaffJobPage
