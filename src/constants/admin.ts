import type { SelectOption } from 'types/components'

/** The reasons an admin can give for a refund. The values are the backend's own. */
export const REFUND_REASON_OPTIONS: SelectOption[] = [
	{ value: 'CUSTOMER_REQUEST', label: 'Customer request' },
	{ value: 'EXCESS_COLLECTION', label: 'Excess money collected' },
	{ value: 'OTHER', label: 'Other' },
]

/** What a reconcile answer means, in plain words. Any other value gets the last line, so a new answer never breaks the page. */
export const RECONCILE_OUTCOME_MESSAGES: Record<string, string> = {
	paid: 'The provider says this payment was paid. The status above is up to date.',
	pending: 'The provider says this payment is still open. Nothing changed.',
	expired: 'The provider says this checkout expired. The status above is up to date.',
	failed: 'The provider says this payment failed. The status above is up to date.',
	nothing_to_do: 'This payment is already settled. Nothing changed.',
	no_reference: 'This attempt never reached the provider, so there is nothing to check.',
}
export const RECONCILE_OUTCOME_FALLBACK =
	'Checked with the provider. The status above is up to date.'
