import { listInvoices } from 'actions/invoices/listInvoices'
import { InvoicesTable } from 'components/invoices/InvoicesTable'
import { InvoicesUnavailable } from 'components/invoices/InvoicesUnavailable'
import { EmptyState } from 'components/ui/EmptyState'
import { INVOICE_FILTER_IDS, INVOICE_SORTABLE, INVOICE_STATUSES } from 'constants/invoices'
import type { InvoiceListProps, InvoiceQuery, InvoiceStatus } from 'types/invoice'
import { parseListQuery } from 'validations/listQuery'

const isStatus = (value: unknown): value is InvoiceStatus =>
	INVOICE_STATUSES.includes(value as InvoiceStatus)

/**
 * The invoice list. It turns the address bar into the backend's query with `parseListQuery` (so only a known sort
 * and a known status get through), asks the backend, and hands plain rows to the client table. The three states are
 * a table, an empty state (no invoices at all) and a retry state (the backend could not answer).
 */
export const InvoiceList = async ({ searchParams }: InvoiceListProps) => {
	const parsed = parseListQuery(await searchParams, {
		sortAllowlist: INVOICE_SORTABLE,
		filterIds: INVOICE_FILTER_IDS,
	})
	const query: InvoiceQuery = {
		page: parsed.page,
		limit: parsed.limit,
		...(parsed.sort ? { sort: parsed.sort as InvoiceQuery['sort'] } : {}),
		...(isStatus(parsed.status) ? { status: parsed.status } : {}),
	}
	const outcome = await listInvoices(query)

	if (!outcome.ok) return <InvoicesUnavailable />

	const total = outcome.pagination?.total ?? outcome.result.length
	const filtered = query.status !== undefined

	// No row and no filter on page 1 means this customer has no invoices. A filter or a page past the end keeps the
	// table, which explains itself (and offers the way back).
	if (total === 0 && !filtered && parsed.page === 1)
		return (
			<EmptyState
				title='No invoices yet'
				description='Your invoices will show up here once they are ready to pay.'
			/>
		)

	return <InvoicesTable rows={outcome.result} totalCount={total} />
}
