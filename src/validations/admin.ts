import { toMinorUnits } from 'utils/toMinorUnits'
import { z } from 'zod'

export const updateGatewaySchema = z
	.object({
		gateway: z.enum(['STRIPE', 'RAZORPAY', 'CASHFREE']),
		enabled: z.boolean(),
		weight: z.coerce.number().int().min(0).max(100),
	})
	.refine(value => (value.enabled ? value.weight > 0 : true), {
		path: ['weight'],
		message: 'An enabled gateway needs a weight above 0.',
	})

export const reconcileSchema = z.object({ paymentId: z.uuid() })

/** The refund form: the amount is typed in major units and becomes a whole number of minor units. */
export const createRefundSchema = z.object({
	paymentId: z.uuid(),
	attemptId: z.uuid(),
	amount: z
		.string()
		.transform(value => toMinorUnits(value))
		.refine((value): value is number => value !== null, 'Enter an amount like 250 or 250.50.'),
	reason: z.enum(['CUSTOMER_REQUEST', 'EXCESS_COLLECTION', 'OTHER']),
	idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
})
