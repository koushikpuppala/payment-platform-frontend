import { CHECKOUT_URL_PREFIXES } from 'constants/payments'

/** True only for an address on Stripe's hosted checkout or a Razorpay short link. Anything else is never followed. */
export const isCheckoutUrl = (value: string): boolean =>
	CHECKOUT_URL_PREFIXES.some(prefix => value.startsWith(prefix))
