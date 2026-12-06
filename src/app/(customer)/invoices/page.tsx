import { requireUser } from 'actions/auth/requireUser'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { EmptyState } from 'components/ui/EmptyState'
import { PageHeader } from 'components/ui/PageHeader'

// A stand in so signing in lands on a real page. Row 7 (customer invoices) replaces it.
const InvoicesPage = async () => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser()

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Invoices' description='The invoices you can pay will be listed here.' />
			<EmptyState
				title='No invoices yet'
				description='Your invoices will show up here once they are ready to pay.'
			/>
		</>
	)
}

export default InvoicesPage
