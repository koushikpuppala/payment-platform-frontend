import { requireUser } from 'actions/auth/requireUser'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { EmptyState } from 'components/ui/EmptyState'
import { PageHeader } from 'components/ui/PageHeader'

// A stand in so signing in lands on a real page. Row 14 (staff payment search) replaces it.
const StaffPaymentsPage = async () => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['staff'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Payments' description='Search and review payments here.' />
			<EmptyState
				title='No payments to show'
				description='Payment search arrives in a later release.'
			/>
		</>
	)
}

export default StaffPaymentsPage
