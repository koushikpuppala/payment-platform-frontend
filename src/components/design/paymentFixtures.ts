import type { DemoPayment, DemoPaymentPage } from 'types/design'
import type { ListQuery } from 'types/listQuery'

const STATUSES = ['paid', 'pending', 'failed', 'cancelled', 'paid', 'paid'] as const
const CUSTOMERS = [
	'Asha Rao',
	'Kiran Shah',
	'Northwind Ltd',
	'Dev Patel',
	'Lena Fischer',
	'Meera Iyer',
	'Ravi Menon',
] as const
const HOUR_MS = 60 * 60 * 1000

// Made up and deterministic: 47 payments, newest first, no real person, token or key.
export const DEMO_PAYMENTS: DemoPayment[] = Array.from({ length: 47 }, (_, index) => ({
	reference: `pay_${(0x8f31c2 - index * 4097).toString(16).padStart(6, '0')}`,
	customer: CUSTOMERS[index % CUSTOMERS.length] as string,
	status: STATUSES[index % STATUSES.length] as string,
	amount: {
		amount: (((index * 37) % 90) + 1) * 10000 + (index % 5) * 500,
		currency: index % 9 === 4 ? 'USD' : 'INR',
	},
	createdAt: new Date(Date.UTC(2026, 11, 5, 12) - index * 7 * HOUR_MS).toISOString(),
}))

export const DEMO_SORTABLE = ['reference', 'customer', 'amount', 'createdAt'] as const
export const DEMO_FILTER_IDS = ['status'] as const

const sortValue = (payment: DemoPayment, field: string): string | number =>
	field === 'amount' ? payment.amount.amount : String(payment[field as keyof DemoPayment])

/**
 * Answers a list query the way the backend list route does: filter by status and by the date
 * range (`from` inclusive, `to` exclusive), sort, then take the page. Not real data access.
 */
export const listDemoPayments = (query: ListQuery): DemoPaymentPage => {
	const from = typeof query.from === 'string' ? Date.parse(query.from) : undefined
	const to = typeof query.to === 'string' ? Date.parse(query.to) : undefined

	const matching = DEMO_PAYMENTS.filter(
		payment =>
			(!query.status || payment.status === query.status) &&
			(from === undefined || Date.parse(payment.createdAt) >= from) &&
			(to === undefined || Date.parse(payment.createdAt) < to),
	)

	if (query.sort) {
		const field = query.sort.replace(/^-/, '')
		const direction = query.sort.startsWith('-') ? -1 : 1

		matching.sort((a, b) => {
			const left = sortValue(a, field)
			const right = sortValue(b, field)

			if (left === right) return 0

			return (left < right ? -1 : 1) * direction
		})
	}

	const start = (query.page - 1) * query.limit

	return { rows: matching.slice(start, start + query.limit), total: matching.length }
}
