import type { InstallationJob, JobSubmission } from 'types/installationJob'

export const JOB_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c01'
export const ENGINEER_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c02'
export const SUBMISSION_ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c03'

export const JOB: InstallationJob = {
	id: JOB_ID,
	serviceReferenceId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c04',
	customerId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c05',
	branchId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c06',
	engineerId: ENGINEER_ID,
	status: 'ASSIGNED',
	scheduledFor: '2026-12-09T09:00:00.000Z',
	notes: 'Call before arriving',
	version: 2,
	completedAt: null,
	cancelledAt: null,
	cancelReason: null,
	createdAt: '2026-12-01T00:00:00.000Z',
	updatedAt: '2026-12-02T00:00:00.000Z',
}

export const HELD: JobSubmission = {
	id: SUBMISSION_ID,
	jobId: JOB_ID,
	clientSubmissionId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c07',
	engineerId: ENGINEER_ID,
	baseVersion: 1,
	outcome: 'NEEDS_REVIEW',
	conflictReason: 'The job changed (version 1 became 2) after you loaded it.',
	completedOnDeviceAt: '2026-12-09T08:00:00.000Z',
	receivedAt: '2026-12-09T08:05:00.000Z',
	resolvedBy: null,
	resolvedAt: null,
	resolutionNote: null,
	notes: 'Router in the living room',
	materials: [
		{ kind: 'DEVICE', sku: 'ONT-1', serialNumber: 'SN-0001', quantity: 1, installed: false },
		{ kind: 'MATERIAL', sku: 'CABLE-CAT6', serialNumber: null, quantity: 30, installed: false },
	],
	evidence: [],
}
