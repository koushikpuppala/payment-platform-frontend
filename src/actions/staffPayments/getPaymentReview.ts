import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { CallResult } from 'types/apiResult'
import type { PaymentReview } from 'types/staffPayment'
import { z } from 'zod'

const ID = z.uuid()

/**
 * The review of one payment. A server only loader. An id that is not a UUID answers `NOT_FOUND` without calling the
 * backend, the same answer an out of scope payment gets, so the page cannot tell the two apart.
 */
export const getPaymentReview = async (id: string): Promise<CallResult<PaymentReview>> => {
	if (!ID.safeParse(id).success)
		return { ok: false, code: 'NOT_FOUND', message: 'Payment not found.' }

	return call(api.GET('/api/v1/payments/{id}/review', { params: { path: { id: pathId(id) } } }))
}
