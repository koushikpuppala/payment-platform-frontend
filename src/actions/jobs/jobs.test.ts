import { afterEach, expect, it, vi } from 'vitest'
import { JOB, JOB_ID, SUBMISSION_ID } from 'test/jobFixtures'
import { completeJob } from './completeJob'
import { getJob } from './getJob'
import { listJobSubmissions } from './listJobSubmissions'
import { listJobs } from './listJobs'
import { resolveSubmission } from './resolveSubmission'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))
const revalidate = vi.hoisted(() => vi.fn())

vi.mock('next/cache', () => ({ revalidatePath: revalidate }))

const DRAFT = {
	jobId: JOB_ID,
	clientSubmissionId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10',
	baseVersion: 2,
	completedOnDeviceAt: '2026-12-09T08:00:00.000Z',
	devices: [{ sku: 'ONT-1', serialNumber: 'SN-0001' }],
	materials: [{ sku: 'CABLE-CAT6', quantity: '30' }],
	notes: '',
}
const answer = (status: number, body: object) =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body, { status })))
const sent = async () => {
	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	return {
		url: new URL(request.url),
		method: request.method,
		body: await request
			.clone()
			.json()
			.catch(() => null),
	}
}
const form = (values: Record<string, string>) => {
	const data = new FormData()

	for (const [name, value] of Object.entries(values)) data.set(name, value)

	return data
}

afterEach(() => {
	vi.unstubAllGlobals()
	revalidate.mockClear()
})

it('asks for a page of jobs with the filters it was given', async () => {
	answer(200, { message: 'ok', result: [JOB] })
	await listJobs({ status: 'ASSIGNED', needsReview: true })

	const { url } = await sent()

	expect(url.pathname).toBe('/api/v1/installation-jobs')
	expect(url.searchParams.get('status')).toBe('ASSIGNED')
	expect(url.searchParams.get('needsReview')).toBe('true')
})

it('loads one job and its submissions, and answers NOT_FOUND for a bad id without calling the backend', async () => {
	answer(200, { message: 'ok', result: JOB })
	expect(await getJob(JOB_ID)).toMatchObject({ ok: true })
	expect((await sent()).url.pathname).toBe(`/api/v1/installation-jobs/${JOB_ID}`)

	answer(200, { message: 'ok', result: [] })
	await listJobSubmissions(JOB_ID)
	expect((await sent()).url.pathname).toBe(`/api/v1/installation-jobs/${JOB_ID}/submissions`)

	vi.stubGlobal('fetch', vi.fn())
	expect(await getJob('../x')).toMatchObject({ ok: false, code: 'NOT_FOUND' })
	expect(await listJobSubmissions('../x')).toMatchObject({ ok: false, code: 'NOT_FOUND' })
	expect(fetch).not.toHaveBeenCalled()
})

it('sends a completion with whole number quantities and no evidence, and refreshes the job pages', async () => {
	answer(201, { message: 'ok', result: { status: 'ACCEPTED', submissionId: SUBMISSION_ID } })
	expect(await completeJob(DRAFT)).toEqual({ done: true })

	const { url, method, body } = await sent()

	expect(url.pathname).toBe(`/api/v1/installation-jobs/${JOB_ID}/submissions`)
	expect(method).toBe('POST')
	expect(body).toMatchObject({
		clientSubmissionId: DRAFT.clientSubmissionId,
		baseVersion: 2,
		devices: [{ sku: 'ONT-1', serialNumber: 'SN-0001' }],
		materials: [{ sku: 'CABLE-CAT6', quantity: 30 }],
		evidence: [],
	})
	expect(body).not.toHaveProperty('jobId')
	expect(revalidate).toHaveBeenCalledWith(`/staff/jobs/${JOB_ID}`)
})

it('says held, not failed, when the backend kept the work for review', async () => {
	answer(409, { code: 'JOB_CHANGED', message: 'The job changed. The submission was kept.' })

	const state = await completeJob(DRAFT)

	expect(state.held?.message).toContain('office changed this job')
	expect(state.error).toBeUndefined()

	// The repeat of a held completion answers 200 with the held state.
	answer(200, {
		message: 'ok',
		result: {
			status: 'NEEDS_REVIEW',
			reason: 'The job was cancelled.',
			submissionId: SUBMISSION_ID,
		},
	})
	expect((await completeJob(DRAFT)).held?.message).toBe('The job was cancelled.')
})

it('asks the form to keep its copy and retry when the backend cannot be reached', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))

	const state = await completeJob(DRAFT)

	expect(state.retry?.message).toBeTruthy()
	expect(state.done).toBeUndefined()

	answer(503, { code: 'SERVICE_UNAVAILABLE', message: 'x' })
	expect((await completeJob(DRAFT)).retry).toBeTruthy()
})

it('returns a refusal sending again will not fix, in plain words', async () => {
	answer(409, { code: 'DEVICE_ALREADY_INSTALLED', message: 'x' })
	expect((await completeJob(DRAFT)).error).toMatchObject({
		code: 'DEVICE_ALREADY_INSTALLED',
		message: expect.stringContaining('serial number'),
	})

	answer(404, { code: 'NOT_FOUND', message: 'x' })
	expect((await completeJob(DRAFT)).error?.code).toBe('NOT_FOUND')
})

it('refuses a bad completion without calling the backend', async () => {
	vi.stubGlobal('fetch', vi.fn())

	expect((await completeJob({ ...DRAFT, jobId: '../x' })).fieldErrors).toBeTruthy()
	expect(
		(await completeJob({ ...DRAFT, materials: [{ sku: 'C', quantity: '0' }] })).fieldErrors
			?.materials,
	).toBeTruthy()
	expect(
		(await completeJob({ ...DRAFT, devices: [{ sku: 'ONT', serialNumber: '' }] })).fieldErrors
			?.devices,
	).toBeTruthy()
	expect(
		(await completeJob({ ...DRAFT, materials: [{ sku: 'C', quantity: '1.5' }] })).fieldErrors,
	).toBeTruthy()
	expect(fetch).not.toHaveBeenCalled()
})

it('sends an office decision with its reason, and refreshes the job pages', async () => {
	answer(201, { message: 'ok', result: { id: SUBMISSION_ID } })
	expect(
		await resolveSubmission(
			{},
			form({
				jobId: JOB_ID,
				submissionId: SUBMISSION_ID,
				decision: 'accept',
				note: 'Checked by phone',
			}),
		),
	).toEqual({ done: true })
	expect(await sent()).toMatchObject({
		url: { pathname: `/api/v1/installation-jobs/${JOB_ID}/submissions/${SUBMISSION_ID}/resolve` },
		body: { decision: 'accept', note: 'Checked by phone' },
	})
	expect(revalidate).toHaveBeenCalledWith(`/staff/jobs/${JOB_ID}`)
})

it('refuses a decision without a reason or with an unknown choice, and shows a backend refusal', async () => {
	vi.stubGlobal('fetch', vi.fn())

	const base = { jobId: JOB_ID, submissionId: SUBMISSION_ID, decision: 'accept', note: 'ok then' }

	expect((await resolveSubmission({}, form({ ...base, note: 'x' }))).fieldErrors?.note).toBeTruthy()
	expect(
		(await resolveSubmission({}, form({ ...base, decision: 'maybe' }))).fieldErrors?.decision,
	).toBeTruthy()
	expect(fetch).not.toHaveBeenCalled()

	answer(409, { code: 'JOB_ALREADY_COMPLETED', message: 'x' })
	expect((await resolveSubmission({}, form(base))).error?.message).toContain('already completed')
	expect(revalidate).not.toHaveBeenCalled()
})
