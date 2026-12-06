import { requireUser } from 'actions/auth/requireUser'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { EmptyState } from 'components/ui/EmptyState'
import { PageHeader } from 'components/ui/PageHeader'

// A stand in so signing in lands on a real page. Row 22 (admin payment monitoring) replaces it.
const AdminPage = async () => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['admin'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Admin' description='Payments and gateways are managed from here.' />
			<EmptyState
				title='Nothing to monitor yet'
				description='Admin monitoring arrives in a later release.'
			/>
		</>
	)
}

export default AdminPage
