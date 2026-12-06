import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import type { CallResult } from 'types/apiResult'
import type { InvoiceQuery, InvoiceSummary } from 'types/invoice'

/**
 * One page of the signed in customer's invoices, newest issued first by default. A server only loader: call it
 * from a server component. It is NOT a `'use server'` action on purpose, because every export of such a file is
 * a public endpoint. Which invoices come back is decided by the backend from the session, never by this call.
 */
export const listInvoices = (query: InvoiceQuery = {}): Promise<CallResult<InvoiceSummary[]>> =>
	call(
		api.GET('/api/v1/invoices', {
			params: { query: { page: 1, limit: 20, sort: '-issuedAt', ...query } },
		}),
	)
