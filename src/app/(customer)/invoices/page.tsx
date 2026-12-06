import { requireUser } from 'actions/auth/requireUser'
import { VerifyEmailNotice } from 'components/account/VerifyEmailNotice'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { InvoiceList } from 'components/invoices/InvoiceList'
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

// `searchParams` is request data, and the table reads the address with `useSearchParams`, so the list sits in its own
// Suspense boundary (the layout's one does not cover the shell that partial prefetching builds for this page).
const InvoicesPage = async ({ searchParams }: PageProps<'/invoices'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['customer'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Invoices' description='What you owe, and what you have already paid.' />
			<Suspense fallback={<ListSkeleton />}>
				<InvoiceList searchParams={searchParams} />
			</Suspense>
			{user.emailVerified === false ? <VerifyEmailNotice /> : null}
		</>
	)
}

export default InvoicesPage
