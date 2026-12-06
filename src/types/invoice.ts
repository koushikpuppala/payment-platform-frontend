import type { ReactNode } from 'react'
import type { components, paths } from 'types/openapi.generated'

/** One invoice in a list, as the backend shows it. */
export type InvoiceSummary = components['schemas']['InvoiceSummary']

/** One invoice with its items, as the backend shows it. */
export type InvoiceDetail = components['schemas']['InvoiceDetail']

/** The status values of an invoice (`OPEN`, `PAID`, `VOID`, `CREDITED`). */
export type InvoiceStatus = components['schemas']['InvoiceStatus']

/** The paging, sort and status filter of `GET /api/v1/invoices`. All optional. */
export type InvoiceQuery = NonNullable<paths['/api/v1/invoices']['get']['parameters']['query']>

export type InvoiceListProps = {
	searchParams: Promise<Record<string, string | string[] | undefined>>
}

export type InvoicesTableProps = {
	rows: InvoiceSummary[]
	totalCount: number
}

export type InvoiceDetailViewProps = {
	invoice: InvoiceDetail
	/** A UUID made when the page rendered. It becomes the idempotency key of the Pay form. */
	idempotencyKey: string
}

export type InvoiceFieldProps = {
	label: string
	children: ReactNode
}
