/** Stripe's hosted page. A redirect target that does not start with this is refused (spec 0006 child 0002, AC-8). */
export const CHECKOUT_URL_PREFIX = 'https://checkout.stripe.com/'

/** The backend accepts 8 to 64 letters, digits, underscore and hyphen as an `Idempotency-Key`. */
export const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{8,64}$/
