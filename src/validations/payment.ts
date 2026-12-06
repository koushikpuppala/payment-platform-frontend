import { IDEMPOTENCY_KEY_PATTERN } from 'constants/payments'
import { z } from 'zod'

/** The two hidden fields of the Pay form. Nothing else is read: the browser never sends an amount. */
export const createPaymentSchema = z.object({
	invoiceId: z.uuid(),
	idempotencyKey: z.string().regex(IDEMPOTENCY_KEY_PATTERN),
})
