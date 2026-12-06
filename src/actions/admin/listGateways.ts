import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import type { GatewayConfig } from 'types/admin'
import type { CallResult } from 'types/apiResult'

/** Every gateway with its switch, weight and health. A server only loader. */
export const listGateways = (): Promise<CallResult<GatewayConfig[]>> =>
	call(api.GET('/api/v1/gateways', { params: { query: { page: 1, limit: 100 } } }))
