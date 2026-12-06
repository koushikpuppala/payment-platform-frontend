import { requireUser } from 'actions/auth/requireUser'
import { getPayment } from 'actions/payments/getPayment'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { PaymentStatusView } from 'components/payments/PaymentStatusView'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
import { notFound } from 'next/navigation'

const PaymentPage = async ({ params }: PageProps<'/payments/[id]'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). `params` is awaited only after it.
	const user = await requireUser({ roles: ['customer'] })

	if (!user) return <SessionUnavailable />

	const { id } = await params
	const outcome = await getPayment(id)

	// Another customer's payment, a missing one and a malformed id all end here, with no data.
	if (!outcome.ok && outcome.code === 'NOT_FOUND') notFound()

	if (!outcome.ok) return <PaymentUnavailable />

	// One key per render, so a double click on Try again is one retry (spec 0008 D-AC-4).
	return <PaymentStatusView payment={outcome.result} idempotencyKey={crypto.randomUUID()} />
}

export default PaymentPage
