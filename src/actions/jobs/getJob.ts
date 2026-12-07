import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { CallResult } from 'types/apiResult'
import type { InstallationJob } from 'types/installationJob'
import { z } from 'zod'

const ID = z.uuid()

/**
 * One installation job. A server only loader. An id that is not a UUID answers `NOT_FOUND` without calling the
 * backend, the same answer an out of branch job gets.
 */
export const getJob = async (id: string): Promise<CallResult<InstallationJob>> => {
	if (!ID.safeParse(id).success) return { ok: false, code: 'NOT_FOUND', message: 'Job not found.' }

	return call(api.GET('/api/v1/installation-jobs/{id}', { params: { path: { id: pathId(id) } } }))
}
