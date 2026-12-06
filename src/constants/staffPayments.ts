/** What the staff payment list may sort by (the backend's names; a leading `-` means descending). */
export const STAFF_PAYMENT_SORTABLE = ['createdAt', 'status'] as const

/** The text filters of the staff list, plus the failed shortcut. They are plain form fields, so no JavaScript is needed. */
export const STAFF_PAYMENT_FILTER_IDS = [
	'status',
	'invoiceNumber',
	'providerReference',
	'customer',
	'hasFailedAttempt',
	'gateway',
	'branch',
] as const

export const GATEWAYS = ['STRIPE', 'RAZORPAY', 'CASHFREE'] as const

export const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'CANCELLED'] as const

/** Failure codes in words, so a failure never shows as a bare code. An unknown code shows as itself. */
export const FAILURE_TEXT: Record<string, string> = {
	timeout: 'The provider did not answer in time',
	provider_error: 'The provider refused the request',
	payment_failed: 'The payment was declined or failed',
	expired: 'The payment page expired',
	amount_mismatch: 'The amount did not match, no money was applied',
}
