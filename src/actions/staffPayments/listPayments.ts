import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import type { CallResult } from 'types/apiResult'
import type { PaymentQuery, PaymentRow } from 'types/staffPayment'

/**
 * One page of payments the signed in user may see. A server only loader, not a server action. Which rows come back
 * is decided by the backend from the session (a staff user's own branches); filters can only narrow it.
 */
export const listPayments = (query: PaymentQuery = {}): Promise<CallResult<PaymentRow[]>> =>
	call(api.GET('/api/v1/payments', { params: { query: { page: 1, limit: 20, ...query } } }))
