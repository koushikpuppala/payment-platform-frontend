import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { HELD, JOB, JOB_ID, SUBMISSION_ID } from 'test/jobFixtures'
import { CompleteJobForm } from './CompleteJobForm'
import { JobDetailView } from './JobDetailView'
import { JobsList } from './JobsList'
import { ResolveSubmissionForm } from './ResolveSubmissionForm'
import { SubmissionsPanel } from './SubmissionsPanel'

const mocks = vi.hoisted(() => ({
	completeJob: vi.fn(),
	resolveSubmission: vi.fn(),
	listJobs: vi.fn(),
	refresh: vi.fn(),
}))

vi.mock('actions/jobs/completeJob', () => ({ completeJob: mocks.completeJob }))
vi.mock('actions/jobs/resolveSubmission', () => ({ resolveSubmission: mocks.resolveSubmission }))
vi.mock('actions/jobs/listJobs', () => ({ listJobs: mocks.listJobs }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: mocks.refresh }),
	usePathname: () => '/staff/jobs',
}))

const draftKey = `pp:job-draft:${JOB_ID}`
const fillDevice = async () => {
	await userEvent.type(screen.getByLabelText('Device 1 code'), 'ONT-1')
	await userEvent.type(screen.getByLabelText('Device 1 serial number'), 'SN-0001')
}

beforeEach(() => {
	window.localStorage.clear()
	for (const mock of Object.values(mocks)) mock.mockReset()
	mocks.completeJob.mockResolvedValue({ done: true })
	mocks.resolveSubmission.mockResolvedValue({})
})

it('sends what was entered with the job version, then confirms and refreshes the page', async () => {
	render(<CompleteJobForm job={JOB} />)

	await fillDevice()
	await userEvent.click(screen.getByRole('button', { name: 'Add a material' }))
	await userEvent.type(screen.getByLabelText('Material 1 code'), 'CABLE-CAT6')
	await userEvent.clear(screen.getByLabelText('Material 1 quantity'))
	await userEvent.type(screen.getByLabelText('Material 1 quantity'), '30')
	await userEvent.click(screen.getByRole('button', { name: 'Mark as completed' }))

	expect(await screen.findByText('The job was completed. Thank you.')).toBeTruthy()
	expect(mocks.completeJob).toHaveBeenCalledWith(
		expect.objectContaining({
			jobId: JOB_ID,
			baseVersion: 2,
			devices: [{ sku: 'ONT-1', serialNumber: 'SN-0001' }],
			materials: [{ sku: 'CABLE-CAT6', quantity: '30' }],
		}),
	)
	expect(window.localStorage.getItem(draftKey)).toBeNull()
	expect(mocks.refresh).toHaveBeenCalled()
	await expectNoAxeViolations()
})

it('keeps the completion on the device when the answer is lost, and sends the same submission again', async () => {
	mocks.completeJob.mockRejectedValueOnce(new TypeError('Failed to fetch'))
	render(<CompleteJobForm job={JOB} />)

	await fillDevice()
	await userEvent.click(screen.getByRole('button', { name: 'Mark as completed' }))

	expect(await screen.findByText('Not sent yet')).toBeTruthy()
	expect(screen.getByText(/saved on this device/i)).toBeTruthy()

	const saved = JSON.parse(window.localStorage.getItem(draftKey) as string)

	expect(saved.baseVersion).toBe(2)

	await userEvent.click(screen.getByRole('button', { name: 'Send now' }))

	await waitFor(() => expect(mocks.completeJob).toHaveBeenCalledTimes(2))
	// The retry is the same submission: same id, same version.
	expect(mocks.completeJob.mock.calls[1]?.[0]).toMatchObject({
		clientSubmissionId: saved.clientSubmissionId,
		baseVersion: 2,
	})
	expect(await screen.findByText('The job was completed. Thank you.')).toBeTruthy()
	expect(window.localStorage.getItem(draftKey)).toBeNull()
})

it('sends the saved completion again by itself when the device comes back online', async () => {
	mocks.completeJob.mockResolvedValueOnce({ retry: { message: 'The service is not reachable.' } })
	render(<CompleteJobForm job={JOB} />)

	await fillDevice()
	await userEvent.click(screen.getByRole('button', { name: 'Mark as completed' }))
	await screen.findByText('Not sent yet')

	await act(async () => {
		window.dispatchEvent(new Event('online'))
	})

	await waitFor(() => expect(mocks.completeJob).toHaveBeenCalledTimes(2))
	expect(await screen.findByText('The job was completed. Thank you.')).toBeTruthy()
})

it('offers a completion saved by an earlier visit, with what was typed', async () => {
	window.localStorage.setItem(
		draftKey,
		JSON.stringify({
			clientSubmissionId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10',
			baseVersion: 1,
			completedOnDeviceAt: '2026-12-09T08:00:00.000Z',
			devices: [{ sku: 'ONT-9', serialNumber: 'SN-9' }],
			materials: [],
			notes: 'Left at the gate',
		}),
	)
	render(<CompleteJobForm job={JOB} />)

	expect(
		await screen.findByText('A completion saved on this device has not been sent yet.'),
	).toBeTruthy()
	expect((screen.getByLabelText('Device 1 serial number') as HTMLInputElement).value).toBe('SN-9')
	expect((screen.getByLabelText('Notes') as HTMLTextAreaElement).value).toBe('Left at the gate')

	await userEvent.click(screen.getByRole('button', { name: 'Send now' }))
	await waitFor(() => expect(mocks.completeJob).toHaveBeenCalled())
	// It goes with the version the engineer saw (1), not the job's current one (2), so a change is noticed.
	expect(mocks.completeJob.mock.calls[0]?.[0]).toMatchObject({ baseVersion: 1 })
})

it('says the work was kept for review when the job changed, and does not ask to send it again', async () => {
	mocks.completeJob.mockResolvedValue({ held: { message: 'The office changed this job.' } })
	render(<CompleteJobForm job={JOB} />)

	await fillDevice()
	await userEvent.click(screen.getByRole('button', { name: 'Mark as completed' }))

	expect(
		await screen.findByText('Your work was saved, but the job needs an office decision'),
	).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'Send now' })).toBeNull()
	expect(window.localStorage.getItem(draftKey)).toBeNull()
})

it('shows a refusal and keeps what was typed so it can be fixed', async () => {
	mocks.completeJob.mockResolvedValue({
		error: {
			code: 'DEVICE_ALREADY_INSTALLED',
			message: 'A serial number you entered is already installed.',
		},
	})
	render(<CompleteJobForm job={JOB} />)

	await fillDevice()
	await userEvent.click(screen.getByRole('button', { name: 'Mark as completed' }))

	expect((await screen.findByRole('alert')).textContent).toContain('already installed')
	expect((screen.getByLabelText('Device 1 serial number') as HTMLInputElement).value).toBe(
		'SN-0001',
	)
	expect(window.localStorage.getItem(draftKey)).toBeNull()
})

it('removes the right device row when there are several', async () => {
	render(<CompleteJobForm job={JOB} />)

	await userEvent.type(screen.getByLabelText('Device 1 serial number'), 'FIRST')
	await userEvent.click(screen.getByRole('button', { name: 'Add a device' }))
	await userEvent.type(screen.getByLabelText('Device 2 serial number'), 'SECOND')
	await userEvent.click(screen.getByRole('button', { name: 'Remove device 1' }))

	expect(screen.queryByLabelText('Device 2 serial number')).toBeNull()
	expect((screen.getByLabelText('Device 1 serial number') as HTMLInputElement).value).toBe('SECOND')
})

it('lists the held work with its reason and a decision form, and posts the decision', async () => {
	render(<SubmissionsPanel jobId={JOB_ID} submissions={[HELD]} />)

	expect(screen.getByText('Needs review')).toBeTruthy()
	expect(screen.getByText(/version 1 became 2/)).toBeTruthy()
	expect(screen.getByText('Device ONT-1, serial SN-0001')).toBeTruthy()
	expect(screen.getByText('30 x CABLE-CAT6')).toBeTruthy()

	await userEvent.type(screen.getByLabelText('Reason for your decision'), 'Confirmed by phone')
	await userEvent.click(screen.getByRole('button', { name: 'Accept and complete the job' }))

	const data = mocks.resolveSubmission.mock.calls[0]?.[1] as FormData

	expect(data.get('decision')).toBe('accept')
	expect(data.get('submissionId')).toBe(SUBMISSION_ID)
	expect(data.get('note')).toBe('Confirmed by phone')
	await expectNoAxeViolations()
})

it('shows no decision form for a submission that was already decided, and nothing when there are none', () => {
	const { container, rerender } = render(
		<SubmissionsPanel
			jobId={JOB_ID}
			submissions={[
				{ ...HELD, outcome: 'REJECTED', resolutionNote: 'Wrong site', conflictReason: null },
			]}
		/>,
	)

	expect(screen.getByText('Decision: Wrong site')).toBeTruthy()
	expect(screen.queryByLabelText('Reason for your decision')).toBeNull()

	rerender(<SubmissionsPanel jobId={JOB_ID} submissions={[]} />)
	expect(container.textContent).toBe('')
})

it('shows the decision form refusal and keeps the reason', async () => {
	mocks.resolveSubmission.mockResolvedValue({
		error: {
			code: 'JOB_ALREADY_COMPLETED',
			message: 'This job was already completed by another submission.',
		},
	})
	render(<ResolveSubmissionForm jobId={JOB_ID} submissionId={SUBMISSION_ID} />)

	await userEvent.type(screen.getByLabelText('Reason for your decision'), 'Too late')
	await userEvent.click(screen.getByRole('button', { name: 'Reject' }))

	expect((await screen.findByRole('alert')).textContent).toContain('already completed')
	expect((screen.getByLabelText('Reason for your decision') as HTMLInputElement).value).toBe(
		'Too late',
	)
})

it('shows one job with its status as a word, who has it and when', async () => {
	render(<JobDetailView job={JOB} />)

	expect(screen.getByRole('heading', { level: 1, name: 'Installation job 0192f4b8' })).toBeTruthy()
	expect(screen.getByText('Assigned')).toBeTruthy()
	expect(screen.getByText('Call before arriving')).toBeTruthy()
	await expectNoAxeViolations()
})

it('lists jobs with a filter and says so when there are none', async () => {
	mocks.listJobs.mockResolvedValue({
		ok: true,
		result: [JOB],
		pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
		message: 'ok',
	})

	const { unmount } = render(
		await JobsList({ searchParams: Promise.resolve({ status: 'ASSIGNED' }) }),
	)
	const table = screen.getByRole('table', { name: 'Installation jobs' })

	expect(within(table).getByRole('link', { name: '0192f4b8' }).getAttribute('href')).toBe(
		`/staff/jobs/${JOB_ID}`,
	)
	expect(mocks.listJobs).toHaveBeenCalledWith(expect.objectContaining({ status: 'ASSIGNED' }))
	expect(screen.getByRole('link', { name: 'Assigned' }).getAttribute('aria-current')).toBe('page')
	await expectNoAxeViolations()
	unmount()

	mocks.listJobs.mockResolvedValue({
		ok: true,
		result: [],
		pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
		message: 'ok',
	})
	render(await JobsList({ searchParams: Promise.resolve({ needsReview: 'true' }) }))
	expect(mocks.listJobs).toHaveBeenLastCalledWith(expect.objectContaining({ needsReview: true }))
	expect(screen.getByText('No jobs match this filter')).toBeTruthy()
})

it('ignores an unknown status in the address and tells the user when the backend is unavailable', async () => {
	mocks.listJobs.mockResolvedValue({ ok: false, code: 'NETWORK_ERROR', message: 'x' })
	render(await JobsList({ searchParams: Promise.resolve({ status: 'WEIRD' }) }))

	expect(mocks.listJobs).toHaveBeenCalledWith(
		expect.not.objectContaining({ status: expect.anything() }),
	)
	expect(screen.getByRole('alert')).toBeTruthy()
})
