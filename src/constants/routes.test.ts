// covers: AC-8, AC-11
import { expect, it } from 'vitest'
import { invoicePath, LANDING_PATHS, PROTECTED_PREFIXES, ROUTES } from './routes'

it('has unique paths that all start with a slash, and none with a trailing slash except home', () => {
	const paths = Object.values(ROUTES) as string[]

	expect(new Set(paths).size).toBe(paths.length)

	for (const path of paths) {
		expect(path.startsWith('/')).toBe(true)
		if (path !== '/') expect(path.endsWith('/')).toBe(false)
	}
})

it('keeps home at the root and the development gallery at /design', () => {
	expect(ROUTES.home).toBe('/')
	expect(ROUTES.design).toBe('/design')
})

// covers: spec 0005 AC-19
// A plain string check, so the test compares paths and not the narrow literal types of the route constants.
const isUnderProtected = (path: string): boolean =>
	PROTECTED_PREFIXES.some((prefix: string) => path === prefix || path.startsWith(`${prefix}/`))

it('protects the invoices, payments, staff and admin areas and nothing else', () => {
	expect([...PROTECTED_PREFIXES]).toEqual([
		'/invoices',
		'/payments',
		'/account',
		'/staff',
		'/admin',
	])
})

it('never protects the pages a signed out visitor must reach, or the home page and the gallery', () => {
	for (const open of [ROUTES.home, ROUTES.signIn, ROUTES.register, ROUTES.design])
		expect(isUnderProtected(open)).toBe(false)
})

it('puts every route of a protected area under a protected prefix', () => {
	for (const route of [
		ROUTES.invoices,
		ROUTES.payments,
		ROUTES.staffPayments,
		ROUTES.admin,
		ROUTES.adminPayments,
		ROUTES.adminGateways,
	])
		expect(isUnderProtected(route)).toBe(true)
})

it('sends each role to a page that exists inside a protected area', () => {
	expect(LANDING_PATHS).toEqual({
		customer: '/invoices',
		staff: '/staff/payments',
		admin: '/admin',
	})

	for (const path of Object.values(LANDING_PATHS)) expect(isUnderProtected(path)).toBe(true)
})

it('builds the page of one invoice under the protected invoices prefix, encoding the id', () => {
	expect(invoicePath('abc')).toBe('/invoices/abc')
	expect(invoicePath('a/b')).toBe('/invoices/a%2Fb')
	expect(isUnderProtected(invoicePath('abc'))).toBe(true)
})
