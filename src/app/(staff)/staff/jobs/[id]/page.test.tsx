import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { ENGINEER_ID, HELD, JOB, JOB_ID } from 'test/jobFixtures'
import StaffJobPage from './page'

const mocks = vi.hoisted(() => ({
	requireUser: vi.fn(),
	getJob: vi.fn(),
	listJobSubmissions: vi.fn(),
	notFound: vi.fn(() => {
		throw new Error('NEXT_NOT_FOUND')
	}),
}))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/jobs/getJob', () => ({ getJob: mocks.getJob }))
vi.mock('actions/jobs/listJobSubmissions', () => ({
	listJobSubmissions: mocks.listJobSubmissions,
}))
vi.mock('actions/jobs/completeJob', () => ({ completeJob: vi.fn() }))
vi.mock('actions/jobs/resolveSubmission', () => ({ resolveSubmission: vi.fn() }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: vi.fn() }),
	usePathname: () => `/staff/jobs/${JOB_ID}`,
	notFound: mocks.notFound,
}))

const props = { params: Promise.resolve({ id: JOB_ID }) } as Parameters<typeof StaffJobPage>[0]
const ok = (result: unknown) => ({ ok: true, result, message: 'ok' })

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue({ id: ENGINEER_ID, role: 'staff' })
	mocks.getJob.mockReset().mockResolvedValue(ok(JOB))
	mocks.listJobSubmissions.mockReset().mockResolvedValue(ok([]))
})

it('checks for staff first, then shows the job with the completion form for its engineer', async () => {
	render(await StaffJobPage(props))

	expect(mocks.requireUser).toHaveBeenCalledWith({ roles: ['staff'] })
	expect(screen.getByRole('heading', { level: 1, name: 'Installation job 0192f4b8' })).toBeTruthy()
	expect(screen.getByRole('form', { name: 'Complete this job' })).toBeTruthy()
})

it('shows no completion form to someone the job is not assigned to, or once it is not open', async () => {
	mocks.requireUser.mockResolvedValue({ id: 'someone-else', role: 'staff' })
	const { unmount } = render(await StaffJobPage(props))

	expect(screen.queryByRole('form', { name: 'Complete this job' })).toBeNull()
	unmount()

	mocks.requireUser.mockResolvedValue({ id: ENGINEER_ID, role: 'staff' })
	mocks.getJob.mockResolvedValue(ok({ ...JOB, status: 'COMPLETED' }))
	render(await StaffJobPage(props))

	expect(screen.queryByRole('form', { name: 'Complete this job' })).toBeNull()
})

it('shows held submissions with the decision form', async () => {
	mocks.requireUser.mockResolvedValue({ id: 'office', role: 'staff' })
	mocks.listJobSubmissions.mockResolvedValue(ok([HELD]))
	render(await StaffJobPage(props))

	expect(screen.getByRole('form', { name: 'Decide on this submission' })).toBeTruthy()
})

it('asks for the not found page for an out of branch job, and loads nothing without a session', async () => {
	mocks.getJob.mockResolvedValue({ ok: false, code: 'NOT_FOUND', message: 'x' })
	await expect(StaffJobPage(props)).rejects.toThrow('NEXT_NOT_FOUND')

	mocks.requireUser.mockResolvedValue(null)
	mocks.getJob.mockClear()
	render(await StaffJobPage(props))

	expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
	expect(mocks.getJob).not.toHaveBeenCalled()
})

it('says the job is unavailable when the backend fails', async () => {
	mocks.getJob.mockResolvedValue({ ok: false, code: 'NETWORK_ERROR', message: 'x' })
	render(await StaffJobPage(props))

	expect(screen.getByRole('alert')).toBeTruthy()
})
