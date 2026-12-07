'use server'

import { staffJobPath, ROUTES } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { isRetryableCode, messageForJobCode } from 'lib/jobMessages'
import { revalidatePath } from 'next/cache'
import type { CompleteJobInput, JobActionState } from 'types/installationJob'
import { zodFieldErrors } from 'utils/zodErrors'
import { completeJobSchema } from 'validations/installationJob'

/**
 * Sends one completion of an installation job. The same `clientSubmissionId` can be sent again and again: the backend
 * answers the first result, so a retry after a timeout or a lost answer never completes the job twice. The result tells
 * the form what to do with the copy it keeps on the device:
 *
 * - `done`: recorded (or already recorded), the copy can go.
 * - `held`: the job changed or was already completed, so the completion was kept for an office decision, the copy can go.
 * - `retry`: the backend could not be reached or failed, nothing was decided, keep the copy and send it again.
 * - `error`: a refusal that sending again will not fix (a serial number installed elsewhere, a closed job).
 */
export const completeJob = async (input: CompleteJobInput): Promise<JobActionState> => {
	const parsed = completeJobSchema.safeParse(input)

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

	const { jobId, ...body } = parsed.data
	const result = await call(
		api.POST('/api/v1/installation-jobs/{id}/submissions', {
			params: { path: { id: jobId } },
			body: { ...body, evidence: [], notes: body.notes || undefined },
		}),
	)

	if (result.ok) {
		revalidatePath(staffJobPath(jobId))
		revalidatePath(ROUTES.staffJobs)

		return result.result.status === 'NEEDS_REVIEW'
			? {
					held: {
						message: result.result.reason ?? 'The job changed, so your work was kept for review.',
					},
				}
			: { done: true }
	}

	// A held completion answers 409. Its work is stored on the backend, so the device copy is not needed.
	if (result.code === 'JOB_CHANGED' || result.code === 'JOB_ALREADY_COMPLETED') {
		revalidatePath(staffJobPath(jobId))
		revalidatePath(ROUTES.staffJobs)

		return { held: { message: messageForJobCode(result.code, result.message) } }
	}

	const message = messageForJobCode(result.code, result.message)

	return isRetryableCode(result.code)
		? { retry: { message } }
		: { error: { code: result.code, message } }
}
