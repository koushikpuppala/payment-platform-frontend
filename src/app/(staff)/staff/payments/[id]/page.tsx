import { requireUser } from 'actions/auth/requireUser'
import { getPaymentReview } from 'actions/staffPayments/getPaymentReview'
import { RefundForm } from 'components/admin/RefundForm'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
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

	if (!outcome.ok) return <PaymentUnavailable />

	const review = outcome.result

	// Staff hold the refund permission, and the backend limits them to their own branches (spec 0008 F-AC-5).
	return (
		<PaymentReviewView
			review={review}
			area='staff'
			actions={
				<RefundForm
					paymentId={review.id}
					attempts={review.attempts}
					currency={review.amount.currency}
					// One key per render, so a double click on Start refund is one refund.
					idempotencyKey={crypto.randomUUID()}
				/>
			}
		/>
	)
}

export default StaffPaymentPage
