import { requireUser } from 'actions/auth/requireUser'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { JobsList } from 'components/installationJobs/JobsList'
import { PageHeader } from 'components/ui/PageHeader'
import { Skeleton } from 'components/ui/Skeleton'
import { Suspense } from 'react'

// What shows while the list loads: blocks, so the page keeps its shape.
const ListSkeleton = () => (
	<div role='status' aria-busy='true' className='flex flex-col gap-3'>
		<span className='sr-only'>Loading</span>
		<Skeleton className='h-10 w-full' />
		<Skeleton className='h-10 w-full' />
		<Skeleton className='h-10 w-full' />
	</div>
)

// The installation jobs of the staff user's branches. The staff layout holds the Suspense boundary the list needs.
const StaffJobsPage = async ({ searchParams }: PageProps<'/staff/jobs'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['staff'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader
				title='Installation jobs'
				description='Open a job to complete it, or to decide on a completion that was held for review.'
			/>
			<Suspense fallback={<ListSkeleton />}>
				<JobsList searchParams={searchParams} />
			</Suspense>
		</>
	)
}

export default StaffJobsPage
