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

describe('requireUser with roles (spec 0006 child 0004 AC-7)', () => {
	const as = (role: string) =>
		mocks.getCurrentUser.mockResolvedValue({ status: 'user', user: { ...USER, role } })

	it('returns the user when the role is one the page is for', async () => {
		as('staff')

		await expect(requireUser({ roles: ['staff'] })).resolves.toMatchObject({ role: 'staff' })
		expect(mocks.redirect).not.toHaveBeenCalled()
	})

	it.each([
		['customer', ['staff'], '/invoices'],
		['customer', ['admin'], '/invoices'],
		['staff', ['customer'], '/staff/payments'],
		['admin', ['customer'], '/admin'],
		['admin', ['staff'], '/admin'],
	] as const)(
		'sends a %s away from a page for %j to their own page %s',
		async (role, roles, landing) => {
			as(role)

			await expect(requireUser({ roles })).rejects.toThrow(`NEXT_REDIRECT:${landing}`)
		},
	)

	it('answers a role the app does not know with null, never a redirect that could loop', async () => {
		as('auditor')

		await expect(requireUser({ roles: ['customer'] })).resolves.toBeNull()
		expect(mocks.redirect).not.toHaveBeenCalled()
	})

	it('still sends a signed out visitor to sign in', async () => {
		mocks.getCurrentUser.mockResolvedValue({ status: 'signedOut' })

		await expect(requireUser({ roles: ['customer'] })).rejects.toThrow('NEXT_REDIRECT:/sign-in')
	})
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
