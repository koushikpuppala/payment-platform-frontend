import { requireUser } from 'actions/auth/requireUser'
import { getPaymentReview } from 'actions/staffPayments/getPaymentReview'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { InvoicesUnavailable } from 'components/invoices/InvoicesUnavailable'
import { PaymentReviewView } from 'components/staffPayments/PaymentReviewView'
import { notFound } from 'next/navigation'

const StaffPaymentPage = async ({ params }: PageProps<'/staff/payments/[id]'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). `params` is awaited only after it.
	const user = await requireUser({ roles: ['staff'] })

	if (!user) return <SessionUnavailable />

	const { id } = await params
	const outcome = await getPaymentReview(id)

	// An out of branch payment, a missing one and a malformed id all end here, with no data.
	if (!outcome.ok && outcome.code === 'NOT_FOUND') notFound()

	if (!outcome.ok) return <InvoicesUnavailable />

	return <PaymentReviewView review={outcome.result} area='staff' />
}

export default StaffPaymentPage
