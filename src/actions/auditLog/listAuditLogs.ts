import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import type { CallResult } from 'types/apiResult'
import type { AuditLog, AuditLogQuery } from 'types/auditLog'

/**
 * One page of the backend's audit log, newest first by default. A server only loader: call it from a server
 * component. It is NOT a `'use server'` action on purpose, because every export of such a file is a public
 * endpoint, and this one holds the service key and reads audit data.
 */
export const listAuditLogs = (query: AuditLogQuery = {}): Promise<CallResult<AuditLog[]>> =>
	call(
		api.GET('/api/v1/audit-logs', {
			params: { query: { page: 1, limit: 20, sort: '-createdAt', ...query } },
		}),
	)
