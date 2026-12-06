import { requireUser } from 'actions/auth/requireUser'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { StaffPaymentsList } from 'components/staffPayments/StaffPaymentsList'
import { PageHeader } from 'components/ui/PageHeader'

// The admin payment list (spec 0008 G-AC-1): every branch, with branch and gateway filters.
const AdminPaymentsPage = async ({ searchParams }: PageProps<'/admin/payments'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['admin'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Payments' description='Every payment in every branch.' />
			<StaffPaymentsList searchParams={searchParams} area='admin' />
		</>
	)
}

export default AdminPaymentsPage
