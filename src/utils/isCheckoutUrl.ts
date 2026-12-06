import { CHECKOUT_URL_PREFIX } from 'constants/payments'

/** True only for an address on Stripe's hosted checkout. Anything else is never followed. */
export const isCheckoutUrl = (value: string): boolean => value.startsWith(CHECKOUT_URL_PREFIX)
