import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import StaffJobsPage from './page'

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), listJobs: vi.fn() }))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/jobs/listJobs', () => ({ listJobs: mocks.listJobs }))
vi.mock('next/navigation', () => ({
	usePathname: () => '/staff/jobs',
	useRouter: () => ({ refresh: vi.fn() }),
}))

const props = { searchParams: Promise.resolve({}) } as Parameters<typeof StaffJobsPage>[0]

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue({ id: 'u', role: 'staff' })
	mocks.listJobs.mockReset().mockResolvedValue({
		ok: true,
		result: [],
		pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
		message: 'ok',
	})
})

it('checks for staff first, then shows the page', async () => {
	render(await StaffJobsPage(props))

	expect(mocks.requireUser).toHaveBeenCalledWith({ roles: ['staff'] })
	expect(screen.getByRole('heading', { level: 1, name: 'Installation jobs' })).toBeTruthy()
})

it('loads nothing without a session', async () => {
	mocks.requireUser.mockResolvedValue(null)
	render(await StaffJobsPage(props))

	expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
	expect(mocks.listJobs).not.toHaveBeenCalled()
})
