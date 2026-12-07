import type { ReactNode } from 'react'
import type { ClientErrorCode } from 'types/apiResult'
import type { components, paths } from 'types/openapi.generated'

export type InstallationJob = components['schemas']['InstallationJob']
export type JobSubmission = components['schemas']['JobSubmission']
export type JobStatus = components['schemas']['JobStatus']
export type SubmissionOutcome = components['schemas']['SubmissionOutcome']
export type JobQuery = NonNullable<paths['/api/v1/installation-jobs']['get']['parameters']['query']>

/** One device the engineer installed, as typed on the form. */
export type DraftDevice = { sku: string; serialNumber: string }
/** One material the engineer used. The quantity stays text until it is checked. */
export type DraftMaterial = { sku: string; quantity: string }

/** A device row on the form: the draft fields plus a key of its own. */
export type DeviceRow = DraftDevice & { key: number }
export type MaterialRow = DraftMaterial & { key: number }

/**
 * A completion as the engineer fills it in, and as it is kept on the device until the server has answered. The id and
 * the version are fixed when the completion is first sent, so every retry is the same submission.
 */
export type JobDraft = {
	clientSubmissionId: string
	baseVersion: number
	completedOnDeviceAt: string
	devices: DraftDevice[]
	materials: DraftMaterial[]
	notes: string
}

/** What the job form sends to `completeJob`: a draft and the job it is for. */
export type CompleteJobInput = JobDraft & { jobId: string }

/** What a server action tells a job form. A form never sees a token. */
export type JobActionState = {
	/** The job was completed (or this completion had already been recorded). */
	done?: boolean
	/** The completion was kept for an office decision instead of being applied. */
	held?: { message: string }
	/** The completion could not be sent right now and is still saved on this device. */
	retry?: { message: string }
	error?: { code: ClientErrorCode; message: string }
	fieldErrors?: Partial<Record<'devices' | 'materials' | 'notes' | 'decision' | 'note', string>>
}

export type JobsListProps = {
	searchParams: Promise<Record<string, string | string[] | undefined>>
}
export type JobDetailViewProps = {
	job: InstallationJob
	/** The completion form (for the assigned engineer) and the held submissions with their decision forms. */
	children?: ReactNode
}
export type CompleteJobFormProps = { job: InstallationJob }
export type SubmissionsPanelProps = { jobId: string; submissions: JobSubmission[] }
export type ResolveSubmissionFormProps = { jobId: string; submissionId: string }

export type JobFieldProps = { label: string; children: ReactNode }
/** The filters a jobs list link can carry. */
export type JobListFilters = { status?: JobStatus; needsReview?: boolean }
