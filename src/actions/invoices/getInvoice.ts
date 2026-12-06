import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { CallResult } from 'types/apiResult'
import type { InvoiceDetail } from 'types/invoice'
import { z } from 'zod'

const ID = z.uuid()

/**
 * One of the signed in customer's invoices. A server only loader (see `listInvoices`). An id that is not a UUID
 * never reaches the backend: it answers `NOT_FOUND` here, the same as the backend does for an id that is not
 * yours, so the page cannot tell the two apart.
 */
export const getInvoice = async (id: string): Promise<CallResult<InvoiceDetail>> => {
	if (!ID.safeParse(id).success)
		return { ok: false, code: 'NOT_FOUND', message: 'Invoice not found.' }

	return call(api.GET('/api/v1/invoices/{id}', { params: { path: { id: pathId(id) } } }))
}
