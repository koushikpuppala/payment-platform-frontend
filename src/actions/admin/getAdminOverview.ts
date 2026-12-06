import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import type { AdminOverview } from 'types/admin'
import type { CallResult } from 'types/apiResult'

/** The admin dashboard numbers. A server only loader, never a server action. */
export const getAdminOverview = (): Promise<CallResult<AdminOverview>> =>
	call(api.GET('/api/v1/admin/overview'))
