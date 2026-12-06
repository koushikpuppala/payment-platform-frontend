import { getAdminOverview } from 'actions/admin/getAdminOverview'
import { requireUser } from 'actions/auth/requireUser'
import { AdminDashboard } from 'components/admin/AdminDashboard'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'

const AdminPage = async () => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['admin'] })

	if (!user) return <SessionUnavailable />

	const outcome = await getAdminOverview()

	if (!outcome.ok) return <PaymentUnavailable />

	return <AdminDashboard overview={outcome.result} />
}

export default AdminPage
