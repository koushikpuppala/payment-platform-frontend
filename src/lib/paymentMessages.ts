import { messageForCode } from 'lib/errorMessages'
import type { ClientErrorCode } from 'types/apiResult'

/**
 * What to tell a customer when starting a payment fails. A `default` branch is required: the backend adds
 * codes over time, and an unknown one still falls back to the shared messages.
 */
export const messageForPaymentCode = (code: ClientErrorCode, fallback: string): string => {
	switch (code) {
		case 'INVOICE_NOT_PAYABLE':
			return 'This invoice has nothing left to pay. Refresh the page to see its latest state.'
		case 'GATEWAY_TIMEOUT':
		case 'GATEWAY_ERROR':
			return 'The payment provider could not start the payment. You have not been charged. Please try again.'
		case 'IDEMPOTENCY_KEY_IN_FLIGHT':
			return 'Your payment is still being set up. Wait a moment and try again.'
		case 'IDEMPOTENCY_KEY_REUSED':
			return 'This page is out of date. Refresh it and try again.'
		case 'NOT_FOUND':
			return 'We could not find this invoice.'
		default:
			return messageForCode(code, fallback)
	}
}
