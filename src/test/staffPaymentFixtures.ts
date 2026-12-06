import type { PaymentReview, PaymentRow } from 'types/staffPayment'

export const STAFF_PAYMENT_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c77'

export const ROW: PaymentRow = {
	id: STAFF_PAYMENT_ID,
	status: 'FAILED',
	amount: { amount: 50_000, currency: 'INR' },
	excess: { amount: 0, currency: 'INR' },
	createdAt: '2026-11-10T00:00:00.000Z',
	invoiceId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c12',
	invoiceNumber: 'INV-A',
	customerName: 'Asha Rao',
	branchCode: 'AAA',
	attemptCount: 1,
	latestAttemptStatus: 'FAILED',
	latestGateway: 'STRIPE',
	latestFailureCode: 'expired',
}

export const ATTEMPT: PaymentReview['attempts'][number] = {
	id: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c55',
	attemptNumber: 1,
	gateway: 'STRIPE',
	status: 'FAILED',
	providerReference: 'cs_test_A',
	failureCode: 'expired',
	failureMessage: null,
	startedAt: null,
	completedAt: null,
}

export const REVIEW: PaymentReview = {
	id: STAFF_PAYMENT_ID,
	status: 'FAILED',
	amount: { amount: 50_000, currency: 'INR' },
	collected: { amount: 0, currency: 'INR' },
	excess: { amount: 0, currency: 'INR' },
	refunded: { amount: 0, currency: 'INR' },
	createdAt: '2026-11-10T00:00:00.000Z',
	invoice: {
		id: ROW.invoiceId,
		number: 'INV-A',
		status: 'OPEN',
		outstanding: { amount: 50_000, currency: 'INR' },
	},
	customerName: 'Asha Rao',
	branchCode: 'AAA',
	attempts: [ATTEMPT],
	events: [
		{
			eventType: 'checkout.session.completed',
			outcome: 'FAILED',
			processingError: 'amount_mismatch',
			flagged: true,
			receivedAt: '2026-11-10T00:02:00.000Z',
			processedAt: '2026-11-10T00:02:00.000Z',
		},
	],
}
