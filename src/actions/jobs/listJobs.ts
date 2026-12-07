import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import type { CallResult } from 'types/apiResult'
import type { InstallationJob, JobQuery } from 'types/installationJob'

/**
 * One page of installation jobs the signed in user may see. A server only loader, not a server action. The backend
 * limits the rows to the caller's branches; filters can only narrow them.
 */
export const listJobs = (query: JobQuery = {}): Promise<CallResult<InstallationJob[]>> =>
	call(
		api.GET('/api/v1/installation-jobs', { params: { query: { page: 1, limit: 20, ...query } } }),
	)
