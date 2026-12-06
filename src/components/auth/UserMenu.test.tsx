// covers: spec 0005 AC-21 (name or email, role label, a sign out form)
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { UserMenu } from './UserMenu'

const mocks = vi.hoisted(() => ({ getCurrentUser: vi.fn(), signOut: vi.fn() }))

vi.mock('actions/auth/getCurrentUser', () => ({ getCurrentUser: mocks.getCurrentUser }))
vi.mock('actions/auth/signOut', () => ({ signOut: mocks.signOut }))

beforeEach(() => {
	mocks.getCurrentUser.mockReset()
})

const draw = async () => render(await UserMenu())

it('shows the customer name, the role label and a sign out button', async () => {
	mocks.getCurrentUser.mockResolvedValue({
		status: 'user',
		user: {
			id: 'u',
			email: 'asha@example.com',
			role: 'customer',
			name: 'Asha Rao',
		},
	})
	await draw()

	expect(screen.getByText('Asha Rao')).toBeTruthy()
	expect(screen.getByText('Customer')).toBeTruthy()
	expect(screen.queryByText('asha@example.com')).toBeNull()
	expect(screen.getByRole('button', { name: 'Sign out' }).getAttribute('type')).toBe('submit')
})

it.each([
	['staff', 'Staff'],
	['admin', 'Administrator'],
])('shows the email when a %s has no name, with the role label %s', async (role, label) => {
	mocks.getCurrentUser.mockResolvedValue({
		status: 'user',
		user: { id: 'u', email: 'sam@example.com', role, name: null },
	})
	await draw()

	expect(screen.getByText('sam@example.com')).toBeTruthy()
	expect(screen.getByText(label)).toBeTruthy()
})

it('shows a role it does not know as it came', async () => {
	mocks.getCurrentUser.mockResolvedValue({
		status: 'user',
		user: {
			id: 'u',
			email: 'a@example.com',
			role: 'auditor',
			name: 'A',
		},
	})
	await draw()

	expect(screen.getByText('auditor')).toBeTruthy()
})

it('holds the sign out button in a form', async () => {
	mocks.getCurrentUser.mockResolvedValue({
		status: 'user',
		user: {
			id: 'u',
			email: 'a@example.com',
			role: 'customer',
			name: 'A',
		},
	})
	await draw()

	expect(screen.getByRole('button', { name: 'Sign out' }).closest('form')).not.toBeNull()
})

it.each([
	['signed out', { status: 'signedOut' }],
	['unavailable (the backend could not be asked)', { status: 'unavailable' }],
])('draws nothing when the answer is %s', async (_label, answer) => {
	mocks.getCurrentUser.mockResolvedValue(answer)

	expect(await UserMenu()).toBeNull()
})

it('passes axe', async () => {
	mocks.getCurrentUser.mockResolvedValue({
		status: 'user',
		user: {
			id: 'u',
			email: 'a@example.com',
			role: 'customer',
			name: 'Asha Rao',
		},
	})
	await draw()
	await expectNoAxeViolations()
})
