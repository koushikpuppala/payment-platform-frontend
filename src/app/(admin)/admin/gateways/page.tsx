import { listGateways } from 'actions/admin/listGateways'
import { requireUser } from 'actions/auth/requireUser'
import { GatewayForm } from 'components/admin/GatewayForm'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
import { PageHeader } from 'components/ui/PageHeader'

const AdminGatewaysPage = async () => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['admin'] })

	if (!user) return <SessionUnavailable />

	const outcome = await listGateways()

	if (!outcome.ok) return <PaymentUnavailable />

	return (
		<>
			<PageHeader
				title='Gateways'
				description='Switch a gateway on or off and set how much of the INR traffic it takes. Other currencies always use Stripe.'
			/>
			<div className='grid max-w-3xl grid-cols-1 gap-4 md:grid-cols-2'>
				{outcome.result.map(gateway => (
					<GatewayForm key={gateway.gateway} gateway={gateway} />
				))}
			</div>
		</>
	)
}

export default AdminGatewaysPage
