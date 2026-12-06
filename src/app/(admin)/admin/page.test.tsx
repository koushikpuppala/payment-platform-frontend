// covers: spec 0005 AC-19 (a placeholder page exists, so signing in never lands on a 404, and it checks the user first)
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import AdminPage from './page'

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), refresh: vi.fn() }))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }))

const USER = { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' }
const draw = async () => render(await AdminPage())

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue(USER)
})

describe('for a signed in user', () => {
	it('shows one heading and an empty state, so a signed in visitor lands on a real page', async () => {
		await draw()

		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
		expect(screen.getByRole('heading', { level: 1, name: 'Admin' })).toBeTruthy()
		expect(screen.getByText('Nothing to monitor yet')).toBeTruthy()
	})

	it('shows no data, no link and no button: it is a stand in until its row replaces it', async () => {
		const { container } = await draw()

		expect(container.querySelector('table, button, a')).toBeNull()
	})

	it('has no accessibility violations', async () => {
		await draw()
		await expectNoAxeViolations()
	})
})

describe('the check', () => {
	it('is the first thing the page does, and it asks once', async () => {
		await draw()

		expect(mocks.requireUser).toHaveBeenCalledTimes(1)
	})

	it('shows the retry state, and none of the page, when the session cannot be read right now', async () => {
		mocks.requireUser.mockResolvedValue(null)
		await draw()

		expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
		expect(screen.queryByRole('heading', { level: 1, name: 'Admin' })).toBeNull()
	})

	it('draws nothing at all for a signed out visitor: requireUser redirects, which stops the page', async () => {
		// `redirect()` throws, so the mock throws too. (A mock that returned a rejected promise would leave a stray one
		// behind, which the test runner counts as a failure.)
		mocks.requireUser.mockImplementation(() => {
			throw new Error('NEXT_REDIRECT:/sign-in')
		})

		const outcome = await AdminPage().then(
			() => null,
			(error: unknown) => error,
		)

		expect((outcome as Error).message).toBe('NEXT_REDIRECT:/sign-in')
	})
})
