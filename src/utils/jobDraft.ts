import type { JobDraft } from 'types/installationJob'
import { jobDraftSchema } from 'validations/installationJob'

const keyFor = (jobId: string): string => ['pp:job-draft', jobId].join(':')

/**
 * The completion kept on this device for a job, or null. It is kept from the moment the engineer sends it until the
 * server has answered, so a lost connection loses nothing and a retry is the same submission (same id, same version).
 * A blocked or full storage, and a value that does not match the schema, both read as no draft.
 */
export const loadJobDraft = (jobId: string): JobDraft | null => {
	try {
		const raw = window.localStorage.getItem(keyFor(jobId))

		if (!raw) return null

		const parsed = jobDraftSchema.safeParse(JSON.parse(raw))

		return parsed.success ? parsed.data : null
	} catch {
		return null
	}
}

export const saveJobDraft = (jobId: string, draft: JobDraft): void => {
	try {
		window.localStorage.setItem(keyFor(jobId), JSON.stringify(draft))
	} catch {
		// Storage is blocked or full: the completion is still sent, it just cannot survive a closed tab.
	}
}

export const clearJobDraft = (jobId: string): void => {
	try {
		window.localStorage.removeItem(keyFor(jobId))
	} catch {
		// Nothing to clear.
	}
}
