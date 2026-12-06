import { requireUser } from 'actions/auth/requireUser'
import { getPaymentReview } from 'actions/staffPayments/getPaymentReview'
import { ReconcileButton } from 'components/admin/ReconcileButton'
import { RefundForm } from 'components/admin/RefundForm'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
import { PaymentReviewView } from 'components/staffPayments/PaymentReviewView'
import { notFound } from 'next/navigation'

// The admin review (spec 0008 G-AC-1): the same review staff see, plus Reconcile and Refund.
const AdminPaymentPage = async ({ params }: PageProps<'/admin/payments/[id]'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). `params` is awaited only after it.
	const user = await requireUser({ roles: ['admin'] })

	if (!user) return <SessionUnavailable />

	const { id } = await params
	const outcome = await getPaymentReview(id)

	if (!outcome.ok && outcome.code === 'NOT_FOUND') notFound()

	if (!outcome.ok) return <PaymentUnavailable />

	const review = outcome.result

	return (
		<PaymentReviewView
			review={review}
			area='admin'
			actions={
				<div className='flex flex-col gap-6'>
					{review.status === 'PENDING' ? <ReconcileButton paymentId={review.id} /> : null}
					<RefundForm
						paymentId={review.id}
						attempts={review.attempts}
						currency={review.amount.currency}
						// One key per render, so a double click on Start refund is one refund.
						idempotencyKey={crypto.randomUUID()}
					/>
				</div>
			}
		/>
	)
}

export default AdminPaymentPage
