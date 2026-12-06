// covers: spec 0005 AC-21 (sign out always clears both cookies and redirects, even when the backend is down)
import { beforeEach, expect, it, vi } from 'vitest'
import { signOut } from './signOut'

const mocks = vi.hoisted(() => ({
	order: [] as string[],
	endExistingSession: vi.fn(),
	clearSessionCookies: vi.fn(),
	redirect: vi.fn((path: string) => {
		throw new Error(`NEXT_REDIRECT:${path}`)
	}),
}))

vi.mock('actions/auth/endExistingSession', () => ({ endExistingSession: mocks.endExistingSession }))
vi.mock('lib/session', () => ({ clearSessionCookies: mocks.clearSessionCookies }))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))

beforeEach(() => {
	mocks.order.length = 0
	mocks.endExistingSession.mockReset().mockImplementation(async () => {
		mocks.order.push('end session')
	})
	mocks.clearSessionCookies.mockReset().mockImplementation(async () => {
		mocks.order.push('clear cookies')
	})
	mocks.redirect.mockClear()
})

it('ends the session, clears both cookies and goes to the sign in page, in that order', async () => {
	await expect(signOut()).rejects.toThrow('NEXT_REDIRECT:/sign-in')

	expect(mocks.order).toEqual(['end session', 'clear cookies'])
})

it('still clears the cookies and redirects when ending the session fails quietly', async () => {
	// `endExistingSession` never throws: it logs and returns. The cookies go either way.
	mocks.endExistingSession.mockResolvedValue(undefined)

	await expect(signOut()).rejects.toThrow('NEXT_REDIRECT:/sign-in')
	expect(mocks.clearSessionCookies).toHaveBeenCalledTimes(1)
})
