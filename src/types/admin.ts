import type { ClientErrorCode } from 'types/apiResult'
import type { components } from 'types/openapi.generated'

export type AdminOverview = components['schemas']['AdminOverview']
export type GatewayConfig = components['schemas']['GatewayConfig']
export type ReviewAttempt = components['schemas']['ReviewAttempt']

/** The state of an admin form after its server action ran. It never holds a secret. */
export type AdminFormState = {
	done?: boolean
	/** What the provider said, in a sentence, after a reconcile. */
	outcome?: string
	error?: { code: ClientErrorCode; message: string }
	fieldErrors?: Partial<Record<'weight' | 'amount' | 'reason', string>>
}

export type AdminOverviewViewProps = { overview: AdminOverview }
export type GatewayFormProps = { gateway: GatewayConfig }
export type ReconcileButtonProps = { paymentId: string }
export type RefundFormProps = {
	paymentId: string
	attempts: ReviewAttempt[]
	currency: 'INR' | 'USD'
	/** A UUID made when the page rendered: the idempotency key of one refund submit. */
	idempotencyKey: string
}
