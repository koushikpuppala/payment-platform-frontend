import type { InvoiceDetail, InvoiceSummary } from 'types/invoice'

export const INVOICE_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'

export const SUMMARY: InvoiceSummary = {
	id: INVOICE_ID,
	number: 'INV-2026-0001',
	status: 'OPEN',
	issuedAt: '2026-11-01T09:00:00.000Z',
	dueAt: '2026-11-30T09:00:00.000Z',
	total: { amount: 1_700_000, currency: 'INR' },
	outstanding: { amount: 1_700_000, currency: 'INR' },
}

export const DETAIL: InvoiceDetail = {
	...SUMMARY,
	allocated: { amount: 0, currency: 'INR' },
	credited: { amount: 0, currency: 'INR' },
	serviceReference: { code: 'ACC-1001', label: 'Annual maintenance' },
	items: [
		{
			id: 'i1',
			description: 'Annual maintenance plan',
			quantity: 1,
			unitAmount: { amount: 1_200_000, currency: 'INR' },
			amount: { amount: 1_200_000, currency: 'INR' },
		},
		{
			id: 'i2',
			description: 'Extra site visit',
			quantity: 2,
			unitAmount: { amount: 250_000, currency: 'INR' },
			amount: { amount: 500_000, currency: 'INR' },
		},
	],
}
