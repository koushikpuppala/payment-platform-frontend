// covers: spec 0005 AC-19 (a signed in visitor is sent to the first page of their role)
import { beforeEach, expect, it, vi } from 'vitest'
import { RedirectSignedIn } from './RedirectSignedIn'

const mocks = vi.hoisted(() => ({
	getCurrentUser: vi.fn(),
	redirect: vi.fn((path: string) => {
		throw new Error(`NEXT_REDIRECT:${path}`)
	}),
}))

vi.mock('actions/auth/getCurrentUser', () => ({ getCurrentUser: mocks.getCurrentUser }))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))

beforeEach(() => {
	mocks.getCurrentUser.mockReset()
	mocks.redirect.mockClear()
})

it.each([
	['customer', '/invoices'],
	['staff', '/staff/payments'],
	['admin', '/admin'],
])('sends a %s to %s', async (role, path) => {
	mocks.getCurrentUser.mockResolvedValue({
		status: 'user',
		user: { id: 'u', email: 'a@example.com', role, name: null },
	})

	await expect(RedirectSignedIn()).rejects.toThrow(`NEXT_REDIRECT:${path}`)
})

it.each([
	['signed out', { status: 'signedOut' }],
	['unavailable, so the backend could not be asked', { status: 'unavailable' }],
])(
	'draws nothing and does not redirect when the answer is %s: the page stays as it is',
	async (_label, answer) => {
		mocks.getCurrentUser.mockResolvedValue(answer)

		expect(await RedirectSignedIn()).toBeNull()
		expect(mocks.redirect).not.toHaveBeenCalled()
	},
)
