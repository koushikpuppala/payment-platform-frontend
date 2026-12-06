import { requireUser } from 'actions/auth/requireUser'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { StaffPaymentsList } from 'components/staffPayments/StaffPaymentsList'
import { PageHeader } from 'components/ui/PageHeader'
import { Skeleton } from 'components/ui/Skeleton'
import { Suspense } from 'react'

// What shows while the list loads: a title row of blocks, so the page keeps its shape.
const ListSkeleton = () => (
	<div role='status' aria-busy='true' className='flex flex-col gap-3'>
		<span className='sr-only'>Loading</span>
		<Skeleton className='h-10 w-full' />
		<Skeleton className='h-10 w-full' />
		<Skeleton className='h-10 w-full' />
	</div>
)

// The staff payment search (spec 0007 child 0003). The staff layout holds the Suspense boundary the list needs.
const StaffPaymentsPage = async ({ searchParams }: PageProps<'/staff/payments'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['staff'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader
				title='Payments'
				description='Find a payment in your branches and review its failures.'
			/>
			<Suspense fallback={<ListSkeleton />}>
				<StaffPaymentsList searchParams={searchParams} area='staff' />
			</Suspense>
		</>
	)
}

export default StaffPaymentsPage
