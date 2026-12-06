// covers: spec 0008 G-AC-2, G-AC-4, spec 0005 AC-19
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { OVERVIEW } from 'test/adminFixtures'
import AdminPage from './page'

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), getAdminOverview: vi.fn() }))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/admin/getAdminOverview', () => ({ getAdminOverview: mocks.getAdminOverview }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue({ id: 'u', role: 'admin' })
	mocks.getAdminOverview
		.mockReset()
		.mockResolvedValue({ ok: true, result: OVERVIEW, message: 'ok' })
})

it('checks for admin first, then shows the numbers, the gateway health, the failures and the dead jobs', async () => {
	render(await AdminPage())

	expect(mocks.requireUser).toHaveBeenCalledWith({ roles: ['admin'] })
	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByText('4')).toBeTruthy()
	expect(screen.getByText(/Last error: The provider did not answer in time/)).toBeTruthy()
	expect(screen.getByText('The payment page expired')).toBeTruthy()
	expect(screen.getByText(/2 background jobs gave up/)).toBeTruthy()
	expect(screen.getByRole('link', { name: 'INV-A' }).getAttribute('href')).toBe(
		'/admin/payments/0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c77',
	)
})

it('shows the retry state when the backend cannot answer, and loads nothing without a session', async () => {
	mocks.getAdminOverview.mockResolvedValue({ ok: false, code: 'NETWORK_ERROR', message: 'down' })
	render(await AdminPage())
	expect(screen.getByRole('alert').textContent).toContain('We cannot load this payment')

	mocks.requireUser.mockResolvedValue(null)
	mocks.getAdminOverview.mockClear()
	render(await AdminPage())
	expect(mocks.getAdminOverview).not.toHaveBeenCalled()
})
