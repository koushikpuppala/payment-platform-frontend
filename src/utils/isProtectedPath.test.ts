// covers: spec 0005 AC-19 (protected prefixes match on path segment boundaries)
import { describe, expect, it } from 'vitest'
import { isProtectedPath } from './isProtectedPath'

describe('isProtectedPath', () => {
	it.each([
		'/invoices',
		'/invoices/1',
		'/invoices/inv_1/pay',
		'/payments',
		'/payments/abc',
		'/staff',
		'/staff/payments',
		'/staff/payments/42',
		'/admin',
		'/admin/payments',
		'/admin/gateways',
	])('treats %s as protected', path => {
		expect(isProtectedPath(path)).toBe(true)
	})

	it.each([
		['the home page', '/'],
		['the sign in page', '/sign-in'],
		['the register page', '/register'],
		['the development gallery', '/design'],
		['the health route', '/api/health'],
		['a path that only starts like a prefix', '/invoicesx'],
		['a look alike staff prefix', '/staffing'],
		['a look alike admin prefix', '/administrator'],
		['a path that holds a prefix in the middle', '/x/invoices'],
		['the prefix with a different letter case', '/Invoices'],
		['an empty path', ''],
	])('does not treat %s as protected', (_label, path) => {
		expect(isProtectedPath(path)).toBe(false)
	})

	it('looks at the path only: a query or fragment is the caller to strip, so a bare prefix with one is not a match', () => {
		expect(isProtectedPath('/invoices?page=2')).toBe(false)
		expect(isProtectedPath('/invoices#top')).toBe(false)
	})
})
