import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { CallResult } from 'types/apiResult'
import type { PaymentStatusResult } from 'types/payment'
import { z } from 'zod'

const ID = z.uuid()

/**
 * One of the signed in customer's payments, as the backend knows it. A server only loader, never a server
 * action. The status on the page comes from here and nowhere else, never from the address bar (spec 0006 child
 * 0003, AC-10). An id that is not a UUID never reaches the backend: it answers `NOT_FOUND`, like another
 * customer's payment does, so the page cannot tell the two apart.
 */
export const getPayment = async (id: string): Promise<CallResult<PaymentStatusResult>> => {
	if (!ID.safeParse(id).success)
		return { ok: false, code: 'NOT_FOUND', message: 'Payment not found.' }

	return call(api.GET('/api/v1/payments/{id}', { params: { path: { id: pathId(id) } } }))
}
