import { requireUser } from 'actions/auth/requireUser'
import { VerifyEmailNotice } from 'components/account/VerifyEmailNotice'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { InvoiceList } from 'components/invoices/InvoiceList'
import { PageHeader } from 'components/ui/PageHeader'

// `searchParams` is request data, and the table reads the address with `useSearchParams`. The customer layout
// already holds the Suspense boundary Cache Components needs above this page.
const InvoicesPage = async ({ searchParams }: PageProps<'/invoices'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['customer'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Invoices' description='What you owe, and what you have already paid.' />
			<InvoiceList searchParams={searchParams} />
			{user.emailVerified === false ? <VerifyEmailNotice /> : null}
		</>
	)
}

export default InvoicesPage
