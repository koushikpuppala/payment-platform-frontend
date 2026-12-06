import type { PaymentStatusResult } from 'types/payment'

export const PAYMENT_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c99'
export const PAYMENT_INVOICE_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c12'

/** A pending payment for INV-2026-0001. Tests change the status. */
export const PAYMENT: PaymentStatusResult = {
	paymentId: PAYMENT_ID,
	status: 'PENDING',
	amount: { amount: 1_700_000, currency: 'INR' },
	invoice: {
		id: PAYMENT_INVOICE_ID,
		number: 'INV-2026-0001',
		status: 'OPEN',
		outstanding: { amount: 1_700_000, currency: 'INR' },
	},
	attempt: { status: 'PENDING', failureCode: null },
}
