import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { CallResult } from 'types/apiResult'
import type { JobSubmission } from 'types/installationJob'
import { z } from 'zod'

const ID = z.uuid()

/** The newest submissions of one job, with what each reports. A server only loader. */
export const listJobSubmissions = async (id: string): Promise<CallResult<JobSubmission[]>> => {
	if (!ID.safeParse(id).success) return { ok: false, code: 'NOT_FOUND', message: 'Job not found.' }

	return call(
		api.GET('/api/v1/installation-jobs/{id}/submissions', {
			params: { path: { id: pathId(id) }, query: { page: 1, limit: 20 } },
		}),
	)
}
