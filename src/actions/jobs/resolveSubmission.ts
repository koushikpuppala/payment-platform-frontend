'use server'

import { staffJobPath, ROUTES } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForJobCode } from 'lib/jobMessages'
import { revalidatePath } from 'next/cache'
import type { JobActionState } from 'types/installationJob'
import { zodFieldErrors } from 'utils/zodErrors'
import { resolveSubmissionSchema } from 'validations/installationJob'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * An office decision on a held submission: accept completes the job from it, reject closes it. The backend allows
 * accept only while the job is still open and audits both.
 */
export const resolveSubmission = async (
	_previous: JobActionState,
	formData: FormData,
): Promise<JobActionState> => {
	const parsed = resolveSubmissionSchema.safeParse({
		jobId: text(formData.get('jobId')),
		submissionId: text(formData.get('submissionId')),
		decision: text(formData.get('decision')),
		note: text(formData.get('note')),
	})

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

	const result = await call(
		api.POST('/api/v1/installation-jobs/{id}/submissions/{submissionId}/resolve', {
			params: { path: { id: parsed.data.jobId, submissionId: parsed.data.submissionId } },
			body: { decision: parsed.data.decision, note: parsed.data.note },
		}),
	)

	if (!result.ok)
		return { error: { code: result.code, message: messageForJobCode(result.code, result.message) } }

	revalidatePath(staffJobPath(parsed.data.jobId))
	revalidatePath(ROUTES.staffJobs)

	return { done: true }
}
