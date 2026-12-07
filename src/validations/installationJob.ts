import { z } from 'zod'

const SKU = z.string().trim().min(1, 'Enter a code.').max(64, 'Use 64 characters or fewer.')

/**
 * A completion sent from the job form. The server action checks it again, because every export of a server action
 * file is a public endpoint. Quantities arrive as text and become whole numbers here.
 */
export const completeJobSchema = z.object({
	jobId: z.uuid(),
	clientSubmissionId: z.uuid(),
	baseVersion: z.number().int().min(1).max(2_000_000_000),
	completedOnDeviceAt: z.iso.datetime(),
	devices: z
		.array(
			z.object({
				sku: SKU,
				serialNumber: z.string().trim().min(1, 'Enter a serial number.').max(128),
			}),
		)
		.max(50),
	materials: z
		.array(
			z.object({
				sku: SKU,
				quantity: z
					.string()
					.regex(/^\d{1,6}$/, 'Enter a whole number.')
					.transform(Number)
					.refine(value => value >= 1 && value <= 100_000, 'Enter a number from 1 to 100000.'),
			}),
		)
		.max(50),
	notes: z.string().max(2000, 'Use 2000 characters or fewer.'),
})

export const resolveSubmissionSchema = z.object({
	jobId: z.uuid(),
	submissionId: z.uuid(),
	decision: z.enum(['accept', 'reject'], 'Choose accept or reject.'),
	note: z.string().trim().min(3, 'Write a short reason (3 characters or more).').max(500),
})

/** What is kept in `localStorage` for a completion that has not been answered yet. Read back with a check, never trusted. */
export const jobDraftSchema = z.object({
	clientSubmissionId: z.uuid(),
	baseVersion: z.number().int().min(1),
	completedOnDeviceAt: z.iso.datetime(),
	devices: z.array(z.object({ sku: z.string(), serialNumber: z.string() })).max(50),
	materials: z.array(z.object({ sku: z.string(), quantity: z.string() })).max(50),
	notes: z.string(),
})
