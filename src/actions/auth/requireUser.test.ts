// covers: spec 0005 AC-19 (the check is the page's first step: user, redirect, or unavailable)
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { requireUser } from './requireUser'

const mocks = vi.hoisted(() => ({
	getCurrentUser: vi.fn(),
	incoming: new Headers(),
	redirect: vi.fn((path: string) => {
		throw new Error(`NEXT_REDIRECT:${path}`)
	}),
}))

vi.mock('actions/auth/getCurrentUser', () => ({ getCurrentUser: mocks.getCurrentUser }))
vi.mock('next/headers', () => ({ headers: async () => mocks.incoming }))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))

const USER = { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' }

beforeEach(() => {
	mocks.getCurrentUser.mockReset()
	mocks.redirect.mockClear()
	mocks.incoming = new Headers()
})

describe('requireUser', () => {
	it('returns the user for a signed in visitor, and does not redirect', async () => {
		mocks.getCurrentUser.mockResolvedValue({ status: 'user', user: USER })

		await expect(requireUser()).resolves.toEqual(USER)
		expect(mocks.redirect).not.toHaveBeenCalled()
	})

	it('returns null, and does not redirect, when the session cannot be read right now: the visitor is still signed in', async () => {
		mocks.getCurrentUser.mockResolvedValue({ status: 'unavailable' })
		mocks.incoming = new Headers({ 'x-pathname': '/invoices' })

		await expect(requireUser()).resolves.toBeNull()
		expect(mocks.redirect).not.toHaveBeenCalled()
	})

	describe('when signed out', () => {
		beforeEach(() => mocks.getCurrentUser.mockResolvedValue({ status: 'signedOut' }))

		it('redirects to sign in, remembering the path and its query', async () => {
			mocks.incoming = new Headers({ 'x-pathname': '/invoices/7?tab=open' })

			await expect(requireUser()).rejects.toThrow(
				`NEXT_REDIRECT:/sign-in?next=${encodeURIComponent('/invoices/7?tab=open')}`,
			)
		})

		it('redirects to plain sign in, with no next, when proxy.ts did not say which page it was', async () => {
			await expect(requireUser()).rejects.toThrow('NEXT_REDIRECT:/sign-in')
			expect(mocks.redirect).toHaveBeenCalledWith('/sign-in')
		})

		it('treats an empty path header as missing', async () => {
			mocks.incoming = new Headers({ 'x-pathname': '' })

			await expect(requireUser()).rejects.toThrow('NEXT_REDIRECT:/sign-in')
			expect(mocks.redirect).toHaveBeenCalledWith('/sign-in')
		})

		it('encodes the path, so a query cannot add a second parameter to the sign in address', async () => {
			mocks.incoming = new Headers({ 'x-pathname': '/invoices?a=1&reason=suspended' })

			await expect(requireUser()).rejects.toThrow()

			expect(String(mocks.redirect.mock.calls[0]?.[0])).not.toContain('&reason')
		})
	})
})
