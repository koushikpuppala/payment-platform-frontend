/** Stripe's hosted page. A redirect target that does not start with this is refused (spec 0006 child 0002, AC-8). */
export const CHECKOUT_URL_PREFIX = 'https://checkout.stripe.com/'

/** The backend accepts 8 to 64 letters, digits, underscore and hyphen as an `Idempotency-Key`. */
export const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{8,64}$/

/**
 * How the status page asks the backend again while a payment is pending (spec 0006 child 0003, AC-10): every 2
 * seconds for the first minute, then every 10 seconds, and never past 10 minutes.
 */
export const POLL_FAST_MS = 2_000
export const POLL_SLOW_MS = 10_000
export const POLL_FAST_WINDOW_MS = 60_000
export const POLL_MAX_MS = 600_000
