import type { AdminOverview, GatewayConfig } from 'types/admin'

const health = {
	status: 'HEALTHY',
	consecutiveFailures: 0,
	lastErrorCode: null,
	lastSuccessAt: null,
	lastFailureAt: null,
} as const

export const GATEWAYS: GatewayConfig[] = [
	{ gateway: 'STRIPE', enabled: true, weight: 100, available: true, health },
	{
		gateway: 'RAZORPAY',
		enabled: false,
		weight: 0,
		available: true,
		health: { ...health, status: 'DOWN', consecutiveFailures: 5, lastErrorCode: 'timeout' },
	},
	{ gateway: 'CASHFREE', enabled: false, weight: 0, available: false, health },
]

export const OVERVIEW: AdminOverview = {
	windowDays: 7,
	payments: [
		{ status: 'PENDING', count: 1 },
		{ status: 'PAID', count: 4 },
		{ status: 'FAILED', count: 2 },
		{ status: 'CANCELLED', count: 0 },
	],
	gateways: GATEWAYS,
	recentFailures: [
		{
			paymentId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c77',
			invoiceNumber: 'INV-A',
			gateway: 'STRIPE',
			failureCode: 'expired',
			at: '2026-12-05T10:00:00.000Z',
		},
	],
	deadJobs: 2,
}
